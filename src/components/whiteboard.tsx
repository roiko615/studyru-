"use client"
import { useRef, useEffect, useState, useReducer } from "react"
import { db } from "@/lib/firebase/firebase"
import { doc, onSnapshot, setDoc, getDoc } from "firebase/firestore"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Trash2, Palette, Pen, MousePointer, Square, Circle, StickyNote, Loader2 } from "lucide-react"
import { useLanguage } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "./ui/textarea"

type Tool = "pen" | "select" | "rect" | "circle" | "note"

interface Element {
  id: string
  type: Tool
  x: number
  y: number
  width?: number
  height?: number
  points?: { x: number; y: number }[]
  color?: string
  text?: string
}

interface WhiteboardState {
  elements: Element[]
  selectedElementId: string | null
}

type Action =
  | { type: "SET_ELEMENTS"; payload: Element[] }
  | { type: "ADD_ELEMENT"; payload: Element }
  | { type: "UPDATE_ELEMENT"; payload: Element }
  | { type: "SELECT_ELEMENT"; payload: string | null }
  | { type: "CLEAR" }

const whiteboardReducer = (state: WhiteboardState, action: Action): WhiteboardState => {
  switch (action.type) {
    case "SET_ELEMENTS":
      return { ...state, elements: action.payload }
    case "ADD_ELEMENT":
      return { ...state, elements: [...state.elements, action.payload] }
    case "UPDATE_ELEMENT": {
      const elements = state.elements.map(el => (el.id === action.payload.id ? action.payload : el))
      return { ...state, elements }
    }
    case "SELECT_ELEMENT":
      return { ...state, selectedElementId: action.payload }
    case "CLEAR":
        return { ...state, elements: []}
    default:
      return state
  }
}

export function Whiteboard() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [state, dispatch] = useReducer(whiteboardReducer, { elements: [], selectedElementId: null })
  const [isDrawing, setIsDrawing] = useState(false)
  const [color, setColor] = useState("#000000")
  const [tool, setTool] = useState<Tool>("pen")
  const [isLoading, setIsLoading] = useState(true)
  const [editingNote, setEditingNote] = useState<{id: string, text: string} | null>(null)
  const { toast } = useToast()

  const getWhiteboardDocRef = () => {
    if (!user) return null
    return doc(db, "whiteboards", user.uid)
  }

  // Load and subscribe to whiteboard data
  useEffect(() => {
    if (!user) {
        setIsLoading(false)
        return
    }
    const docRef = getWhiteboardDocRef()
    if (!docRef) return;

    const unsubscribe = onSnapshot(docRef, (snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.data()
            if(data.elements) {
                dispatch({ type: "SET_ELEMENTS", payload: data.elements })
            }
        }
        setIsLoading(false)
    }, (error) => {
        console.error("Error fetching whiteboard:", error)
        setIsLoading(false)
    })
    return () => unsubscribe()
  }, [user])

  // Save whiteboard data
  useEffect(() => {
    const docRef = getWhiteboardDocRef()
    if (!docRef || isLoading) return
    
    // Debounce saving
    const handler = setTimeout(() => {
      setDoc(docRef, { elements: state.elements, updatedAt: new Date() }, { merge: true })
        .catch(error => console.error("Error saving whiteboard:", error))
    }, 1000)

    return () => clearTimeout(handler)
  }, [state.elements, user, isLoading])

  // Drawing logic
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext("2d")
    if (!context) return

    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = "white"
    context.fillRect(0, 0, canvas.width, canvas.height)

    state.elements.forEach(element => {
      context.strokeStyle = element.color || "#000000"
      context.fillStyle = element.color || "#000000"
      context.lineWidth = 3

      if (element.type === "pen" && element.points) {
        context.beginPath()
        context.moveTo(element.points[0].x, element.points[0].y)
        element.points.forEach(point => context.lineTo(point.x, point.y))
        context.stroke()
      } else if (element.type === "rect" && element.width && element.height) {
        context.strokeRect(element.x, element.y, element.width, element.height)
      } else if (element.type === "circle" && element.width && element.height) {
        context.beginPath()
        context.ellipse(element.x + element.width / 2, element.y + element.height / 2, Math.abs(element.width / 2), Math.abs(element.height / 2), 0, 0, 2 * Math.PI)
        context.stroke()
      } else if (element.type === "note") {
        context.fillStyle = "#FFFACD" // Light yellow for sticky note
        context.fillRect(element.x, element.y, 200, 150)
        context.strokeRect(element.x, element.y, 200, 150)
        context.fillStyle = "#000000"
        context.font = "16px sans-serif"
        const text = element.text || ""
        const lines = text.split('\n')
        lines.forEach((line, index) => {
            context.fillText(line, element.x + 10, element.y + 25 + index * 20)
        })
      }

      // Highlight selected element
      if (state.selectedElementId === element.id) {
        context.strokeStyle = "#3B82F6" // Blue
        context.lineWidth = 2
        const padding = 5
        let w = element.width || 0
        let h = element.height || 0
        if(element.type === "note") { w = 200; h = 150}

        context.strokeRect(element.x - padding, element.y - padding, w + padding * 2, h + padding * 2)
      }
    })
  }, [state.elements, state.selectedElementId])

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (editingNote) return;
    const { offsetX, offsetY } = e.nativeEvent
    const id = new Date().toISOString()
    setIsDrawing(true)

    if (tool === 'select') {
        const selected = state.elements.find(el => {
             const w = el.width || (el.type === "note" ? 200 : 0);
             const h = el.height || (el.type === "note" ? 150 : 0);
             return offsetX >= el.x && offsetX <= el.x + w && offsetY >= el.y && offsetY <= el.y + h;
        })
        dispatch({ type: "SELECT_ELEMENT", payload: selected?.id || null });
    } else if (tool === "pen") {
        dispatch({ type: "ADD_ELEMENT", payload: { id, type: "pen", x: offsetX, y: offsetY, points: [{ x: offsetX, y: offsetY }], color } })
    } else if (tool === "rect" || tool === "circle") {
        dispatch({ type: "ADD_ELEMENT", payload: { id, type: tool, x: offsetX, y: offsetY, width: 0, height: 0, color } })
    } else if (tool === "note") {
        dispatch({ type: "ADD_ELEMENT", payload: { id, type: "note", x:offsetX, y:offsetY, text: t.whiteboard.newNoteText }})
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const { offsetX, offsetY } = e.nativeEvent
    const currentElement = state.elements[state.elements.length - 1]

    if (tool === 'select' && state.selectedElementId) {
        const selectedElement = state.elements.find(el => el.id === state.selectedElementId)
        if(selectedElement) {
            dispatch({ type: "UPDATE_ELEMENT", payload: { ...selectedElement, x: offsetX - (selectedElement.width || 0) / 2, y: offsetY - (selectedElement.height || 0) / 2 }})
        }
    } else if (tool === "pen") {
        const newPoints = [...(currentElement.points || []), { x: offsetX, y: offsetY }]
        dispatch({ type: "UPDATE_ELEMENT", payload: { ...currentElement, points: newPoints } })
    } else if ((tool === "rect" || tool === "circle") && currentElement) {
        dispatch({ type: "UPDATE_ELEMENT", payload: { ...currentElement, width: offsetX - currentElement.x, height: offsetY - currentElement.y } })
    }
  }

  const handleMouseUp = () => {
    setIsDrawing(false)
     if (tool === 'select') {
        // No need to reset selection on mouse up
    } else {
        dispatch({type: 'SELECT_ELEMENT', payload: null})
    }
  }

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = e.nativeEvent
    const clickedElement = state.elements.find(el => {
        if(el.type !== 'note') return false;
        return offsetX >= el.x && offsetX <= el.x + 200 && offsetY >= el.y && offsetY <= el.y + 150;
    })
    if(clickedElement) {
        setTool('select')
        dispatch({type: 'SELECT_ELEMENT', payload: clickedElement.id})
        setEditingNote({ id: clickedElement.id, text: clickedElement.text || ''})
    }
  }
  
  const handleNoteTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if(!editingNote) return;
      setEditingNote({...editingNote, text: e.target.value})
  }

  const saveNoteText = () => {
    if(!editingNote) return;
    const elementToUpdate = state.elements.find(el => el.id === editingNote.id);
    if(elementToUpdate) {
        dispatch({ type: "UPDATE_ELEMENT", payload: {...elementToUpdate, text: editingNote.text} })
    }
    setEditingNote(null)
  }

  const clearCanvas = () => {
    dispatch({ type: "CLEAR" })
  }

  const downloadCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const image = canvas.toDataURL("image/png")
    const link = document.createElement("a")
    link.href = image
    link.download = "whiteboard.png"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setColor(e.target.value)
  }

  return (
    <Card className="shadow-strong flex-1 flex flex-col">
      <CardContent className="p-2 sm:p-4 space-y-2 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-2 p-2 rounded-md border">
          {/* Tools */}
          <Button variant={tool === 'pen' ? "default" : "outline"} size="icon" onClick={() => setTool('pen')} aria-label={t.whiteboard.pen}><Pen className="h-5 w-5" /></Button>
          <Button variant={tool === 'select' ? "default" : "outline"} size="icon" onClick={() => setTool('select')} aria-label={t.whiteboard.select}><MousePointer className="h-5 w-5" /></Button>
          <Button variant={tool === 'rect' ? "default" : "outline"} size="icon" onClick={() => setTool('rect')} aria-label={t.whiteboard.rect}><Square className="h-5 w-5" /></Button>
          <Button variant={tool === 'circle' ? "default" : "outline"} size="icon" onClick={() => setTool('circle')} aria-label={t.whiteboard.circle}><Circle className="h-5 w-5" /></Button>
          <Button variant={tool === 'note' ? "default" : "outline"} size="icon" onClick={() => setTool('note')} aria-label={t.whiteboard.note}><StickyNote className="h-5 w-5" /></Button>

          {/* Color */}
          <div className="flex items-center gap-2 p-1 rounded-md">
            <label htmlFor="color-picker" className="cursor-pointer">
              <Palette className="h-5 w-5 text-primary" />
            </label>
            <input id="color-picker" type="color" value={color} onChange={handleColorChange} className="w-8 h-8 rounded-md border-none cursor-pointer bg-transparent"/>
          </div>

          <div className="flex-grow"></div>

          {/* Actions */}
          <Button variant="outline" size="icon" onClick={clearCanvas} aria-label={t.whiteboard.clear}>
            <Trash2 className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="icon" onClick={downloadCanvas} aria-label={t.whiteboard.download}>
            <Download className="h-5 w-5" />
          </Button>
        </div>
        <div className="relative w-full flex-1 bg-white rounded-md border overflow-hidden shadow-inner">
          {isLoading ? (
             <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-20">
                <Loader2 className="h-8 w-8 animate-spin" />
             </div>
          ) : (
            <>
                <canvas
                    ref={canvasRef}
                    width={1000} // Set a fixed initial size, will be updated by container
                    height={800}
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseUp}
                    onDoubleClick={handleDoubleClick}
                    className="absolute inset-0 w-full h-full"
                    style={{ touchAction: 'none' }}
                />
                {editingNote && (
                    <div className="absolute p-2" style={{left: state.elements.find(el => el.id === editingNote.id)?.x, top: state.elements.find(el => el.id === editingNote.id)?.y, zIndex: 10}}>
                       <Card className="w-[200px] h-[150px] shadow-lg">
                         <CardContent className="p-1 h-full">
                           <Textarea 
                             value={editingNote.text}
                             onChange={handleNoteTextChange}
                             className="w-full h-full resize-none border-none focus-visible:ring-0 bg-yellow-100"
                           />
                         </CardContent>
                       </Card>
                       <Button onClick={saveNoteText} size="sm" className="mt-2">{t.whiteboard.saveNote}</Button>
                    </div>
                )}
             </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

    