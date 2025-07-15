
"use client"
import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';

const translations = {
  en: {
    sidebar: {
      dashboard: "Dashboard",
      planner: "Planner",
      notes: "Notes",
      whiteboard: "Whiteboard",
      pomodoro: "Pomodoro",
      corrector: "Japanese Corrector",
      qa: "AI Q&A",
      transcribe: "Transcribe",
      profile: "Profile",
      settings: "Settings",
      friends: "Friends"
    },
    appLayout: {
      myAccount: "My Account",
      profile: "Profile",
      settings: "Settings",
      support: "Support",
      logout: "Logout"
    },
    settings: {
      title: "Settings",
      description: "Manage your account and application settings.",
      appearance: {
        title: "Appearance",
        description: "Customize the look and feel of the application."
      },
      theme: {
        label: "Theme Mode",
        light: "Light",
        dark: "Dark",
        system: "System"
      },
      color: {
          label: "Color Theme"
      },
      language: {
        label: "Language",
        disclaimer: "Your language preference is saved to your profile.",
        english: "English",
        japanese: "日本語"
      },
      toasts: {
        success: {
          title: "Success",
          language: "Language preference saved."
        },
        error: {
          title: "Error",
          language: "Could not save language preference."
        }
      }
    },
    dashboard: {
      welcome: "Welcome back",
      description: "Here's a quick overview of your study progress today.",
      tasksCompleted: "Tasks Completed",
      taskProgress: "Your task progress",
      focusTime: "Focus Time",
      pomodoroSessions: "Based on your completed sessions",
      taskGoal: "Task Completion Goal",
      upcomingDeadlines: {
        title: "Upcoming Deadlines",
        description: "Here are your tasks with the nearest deadlines.",
        noTasks: {
          title: "No upcoming deadlines!",
          description: "You have no pending tasks with a due date. Add some in the Planner."
        }
      }
    },
    notes: {
      cardTitle: "My Scratchpad",
      placeholder: "Start typing your notes here... They are saved automatically for you.",
      save: "Save Note",
      saving: "Saving...",
      toasts: {
        success: { title: "Success!", description: "Your note has been saved." },
        error: { title: "Error" },
        loadError: "Failed to load your note.",
        saveError: "Could not save your note. Please try again."
      }
    },
    planner: {
      cardTitle: "Task List",
      cardDescription: "Add, manage, and check off your tasks here.",
      placeholder: "e.g., Read chapter 5 of history book",
      addTask: "Add Task",
      pickDate: "Pick a due date",
      dueDate: "Due"
    },
    whiteboard: {
      description: "A collaborative space for your ideas. Everything is saved automatically.",
      pen: "Pen",
      select: "Select",
      rect: "Rectangle",
      circle: "Circle",
      note: "Sticky Note",
      color: "Color",
      clear: "Clear whiteboard",
      download: "Download as PNG",
      newNoteText: "New Note",
      saveNote: "Save"
    },
    pomodoro: {
      description: "Use this timer to stay focused. Work for 25 minutes, then take a 5-minute break. Completed sessions are logged to your dashboard.",
      focusTime: "Focus Time",
      breakTime: "Break Time",
      start: "Start",
      pause: "Pause",
      reset: "Reset",
      sessionSaved: "Session Complete!",
      sessionDescription: "Your focus time has been logged on the dashboard.",
      toasts: {
        error: {
          title: "Error",
          saveError: "Could not save your session data."
        }
      }
    },
    corrector: {
      cardTitle: "AI Japanese Text Corrector",
      cardDescription: "Enter your Japanese text below and our AI will correct grammar and improve clarity.",
      placeholder: "Enter Japanese text here...",
      buttonText: "Correct Text",
      correctedTextLabel: "Corrected Text:",
      toasts: {
        error: {
          title: "Error",
          empty: "Please enter some text to correct.",
          failed: "Failed to correct text. Please try again."
        }
      }
    },
    qa: {
      description: "Your personal AI study buddy.",
      startConversation: "Ask a question to start the conversation.",
      placeholder: "Type your question here...",
      sendButton: "Send question",
      toasts: {
        error: {
          title: "Error",
          description: "Failed to get an answer. Please try again."
        }
      }
    },
    transcribe: {
      cardDescription: "Upload an audio file to generate a text transcription.",
      selectFile: "Select an audio file",
      changeFile: "Change file",
      buttonText: "Transcribe Audio",
      transcriptionLabel: "Transcription:",
      toasts: {
        fileTooLarge: {
          title: "File too large",
          description: "Please upload an audio file smaller than 4MB."
        },
        error: {
          title: "Error",
          noFile: "Please select an audio file to transcribe.",
          failed: "Failed to transcribe audio. Please try again.",
          fileRead: "Failed to read the audio file."
        }
      }
    },
    profile: {
      defaultBio: "Lover of learning and lifelong student.",
      info: {
        title: "Profile Information",
        description: "Update your personal details here.",
        username: "Username",
        email: "Email",
        bio: "Bio",
        bioPlaceholder: "Tell us a little about yourself",
        save: "Save Changes",
        saving: "Saving..."
      },
      picture: {
        title: "Profile Picture",
        change: "Change Picture",
        uploading: "Uploading..."
      },
      progress: {
        title: "Study Progress",
        tasks: "Tasks Completed",
        focus: "Focus Hours"
      },
      toasts: {
        success: { title: "Success!", description: "Your profile has been updated.", pictureSuccess: "Profile picture updated successfully." },
        error: { title: "Error", uploadError: "Failed to upload picture." },
        loadError: "Could not load your profile data.",
        saveError: "Failed to save profile. Please try again."
      }
    },
    login: {
      title: "Welcome Back",
      description: "Enter your credentials to access your account.",
      email: "Email",
      password: "Password",
      logInButton: "Log In",
      noAccount: "Don't have an account?",
      signUpLink: "Sign up",
      toasts: {
        error: {
          title: "Login Failed",
          invalidCredential: "The email or password you entered is incorrect. Please try again.",
          default: "An unknown error occurred."
        }
      }
    },
    signup: {
      title: "Create an Account",
      description: "Start your journey with StudyVerse today.",
      username: "Username",
      usernamePlaceholder: "Your Name",
      email: "Email",
      password: "Password",
      signUpButton: "Sign Up",
      haveAccount: "Already have an account?",
      logInLink: "Log in",
      toasts: {
        error: {
          title: "Signup Failed"
        }
      }
    },
    landing: {
      login: "Log In",
      getStarted: "Get Started",
      hero: {
        title: "Unlock Your Full Learning Potential",
        description: "StudyVerse is your all-in-one platform for organized, collaborative, and intelligent studying. Plan your sessions, take notes, and get AI-powered assistance.",
        cta: "Start Studying for Free"
      },
      features: {
        title: "Features Designed for Success",
        description: "Everything you need to ace your studies in one place.",
        organize: {
          title: "Organize & Plan",
          description: "Manage study plans, take notes, and use our Pomodoro timer to stay focused."
        },
        ai: {
          title: "AI-Powered Tools",
          description: "Correct Japanese text, get answers to your questions, and transcribe audio with our smart AI."
        },
        collaborate: {
          title: "Collaborate",
          description: "Use the shared whiteboard for group sessions and prepare for team projects."
        }
      },
      footer: "All rights reserved."
    },
    friends: {
        title: "Friends",
        description: "Manage your friends and start new conversations.",
        myFriends: "My Friends",
        addFriend: "Add Friend",
        searchPlaceholder: "Search by username...",
        search: "Search",
        noFriends: "You haven't added any friends yet.",
        startChatting: "Start Chatting",
        toasts: {
            success: {
                title: "Success",
                friendAdded: "Friend added successfully!",
                friendRemoved: "Friend removed."
            },
            error: {
                title: "Error",
                notFound: "User not found.",
                addFailed: "Failed to add friend.",
                removeFailed: "Failed to remove friend."
            }
        }
    },
    chat: {
        title: "Chat",
        placeholder: "Type a message...",
        send: "Send",
        loading: "Loading chat...",
        noMessages: "No messages yet. Say hello!"
    }
  },
  ja: {
    sidebar: {
      dashboard: "ダッシュボード",
      planner: "プランナー",
      notes: "ノート",
      whiteboard: "ホワイトボード",
      pomodoro: "ポモドーロ",
      corrector: "日本語修正",
      qa: "AI質疑応答",
      transcribe: "音声文字起こし",
      profile: "プロフィール",
      settings: "設定",
      friends: "フレンズ"
    },
    appLayout: {
      myAccount: "マイアカウント",
      profile: "プロフィール",
      settings: "設定",
      support: "サポート",
      logout: "ログアウト"
    },
    settings: {
      title: "設定",
      description: "アカウントとアプリケーションの設定を管理します。",
      appearance: {
        title: "外観",
        description: "アプリケーションの見た目をカスタマイズします。"
      },
      theme: {
        label: "テーマモード",
        light: "ライト",
        dark: "ダーク",
        system: "システム"
      },
       color: {
          label: "カラーテーマ"
      },
      language: {
        label: "言語",
        disclaimer: "言語設定はプロフィールに保存されます。",
        english: "English",
        japanese: "日本語"
      },
      toasts: {
        success: {
          title: "成功",
          language: "言語設定を保存しました。"
        },
        error: {
          title: "エラー",
          language: "言語設定の保存に失敗しました。"
        }
      }
    },
    dashboard: {
      welcome: "おかえりなさい",
      description: "今日の学習進捗の概要です。",
      tasksCompleted: "完了したタスク",
      taskProgress: "あなたのタスク進捗",
      focusTime: "集中時間",
      pomodoroSessions: "完了したセッションに基づきます",
      taskGoal: "タスク完了目標",
      upcomingDeadlines: {
        title: "今後の締め切り",
        description: "締め切りが近いタスクです。",
        noTasks: {
          title: "今後の締め切りはありません！",
          description: "期日付きの保留中タスクはありません。プランナーで追加してください。"
        }
      }
    },
    notes: {
      cardTitle: "マイスクラッチパッド",
      placeholder: "ここにノートを書き始めてください...自動で保存されます。",
      save: "ノートを保存",
      saving: "保存中...",
      toasts: {
        success: { title: "成功しました！", description: "ノートが保存されました。" },
        error: { title: "エラー" },
        loadError: "ノートの読み込みに失敗しました。",
        saveError: "ノートを保存できませんでした。もう一度お試しください。"
      }
    },
    planner: {
      cardTitle: "タスクリスト",
      cardDescription: "ここでタスクを追加、管理、チェックします。",
      placeholder: "例：歴史の教科書の5章を読む",
      addTask: "タスクを追加",
      pickDate: "期日を選択",
      dueDate: "期日"
    },
     whiteboard: {
      description: "アイデアを共有するコラボレーションスペース。すべて自動で保存されます。",
      pen: "ペン",
      select: "選択",
      rect: "四角形",
      circle: "円",
      note: "付箋",
      color: "色",
      clear: "ホワイトボードを消去",
      download: "PNGでダウンロード",
      newNoteText: "新規付箋",
      saveNote: "保存"
    },
    pomodoro: {
      description: "このタイマーで集中力を維持しましょう。25分間作業し、5分間休憩します。完了したセッションはダッシュボードに記録されます。",
      focusTime: "集中タイム",
      breakTime: "休憩タイム",
      start: "開始",
      pause: "一時停止",
      reset: "リセット",
      sessionSaved: "セッション完了！",
      sessionDescription: "集中時間がダッシュボードに記録されました。",
      toasts: {
        error: {
          title: "エラー",
          saveError: "セッションデータを保存できませんでした。"
        }
      }
    },
    corrector: {
      cardTitle: "AI日本語文章チェッカー",
      cardDescription: "下の欄に日本語の文章を入力すると、AIが文法を修正し、表現を改善します。",
      placeholder: "ここに日本語の文章を入力してください...",
      buttonText: "文章を修正",
      correctedTextLabel: "修正された文章：",
      toasts: {
        error: {
          title: "エラー",
          empty: "修正するテキストを入力してください。",
          failed: "テキストの修正に失敗しました。もう一度お試しください。"
        }
      }
    },
    qa: {
      description: "あなたのパーソナルAI学習パートナー。",
      startConversation: "質問して会話を始めましょう。",
      placeholder: "ここに質問を入力してください...",
      sendButton: "質問を送信",
      toasts: {
        error: {
          title: "エラー",
          description: "回答の取得に失敗しました。もう一度お試しください。"
        }
      }
    },
    transcribe: {
      cardDescription: "音声ファイルをアップロードして、テキスト起こしを生成します。",
      selectFile: "音声ファイルを選択",
      changeFile: "ファイルを変更",
      buttonText: "音声を文字起こし",
      transcriptionLabel: "文字起こし結果：",
      toasts: {
        fileTooLarge: {
          title: "ファイルが大きすぎます",
          description: "4MB未満の音声ファイルをアップロードしてください。"
        },
        error: {
          title: "エラー",
          noFile: "文字起こしする音声ファイルを選択してください。",
          failed: "音声の文字起こしに失敗しました。もう一度お試しください。",
          fileRead: "音声ファイルの読み込みに失敗しました。"
        }
      }
    },
    profile: {
      defaultBio: "学習を愛する永遠の学生です。",
      info: {
        title: "プロフィール情報",
        description: "ここで個人情報を更新してください。",
        username: "ユーザー名",
        email: "メールアドレス",
        bio: "自己紹介",
        bioPlaceholder: "あなた自身について少し教えてください",
        save: "変更を保存",
        saving: "保存中..."
      },
      picture: {
        title: "プロフィール写真",
        change: "写真を変更",
        uploading: "アップロード中..."
      },
      progress: {
        title: "学習進捗",
        tasks: "完了したタスク",
        focus: "集中時間"
      },
      toasts: {
        success: { title: "成功しました！", description: "プロフィールが更新されました。", pictureSuccess: "プロフィール写真が正常に更新されました。" },
        error: { title: "エラー", uploadError: "写真のアップロードに失敗しました。" },
        loadError: "プロフィールの読み込みに失敗しました。",
        saveError: "プロフィールの保存に失敗しました。もう一度お試しください。"
      }
    },
    login: {
      title: "おかえりなさい",
      description: "アカウントにアクセスするために認証情報を入力してください。",
      email: "メールアドレス",
      password: "パスワード",
      logInButton: "ログイン",
      noAccount: "アカウントをお持ちでないですか？",
      signUpLink: "サインアップ",
      toasts: {
        error: {
          title: "ログイン失敗",
          invalidCredential: "入力されたメールアドレスまたはパスワードが正しくありません。もう一度お試しください。",
          default: "不明なエラーが発生しました。"
        }
      }
    },
    signup: {
      title: "アカウントを作成",
      description: "今日からStudyVerseであなたの旅を始めましょう。",
      username: "ユーザー名",
      usernamePlaceholder: "あなたの名前",
      email: "メールアドレス",
      password: "パスワード",
      signUpButton: "サインアップ",
      haveAccount: "すでにアカウントをお持ちですか？",
      logInLink: "ログイン",
      toasts: {
        error: {
          title: "サインアップ失敗"
        }
      }
    },
    landing: {
      login: "ログイン",
      getStarted: "始める",
      hero: {
        title: "あなたの学習ポテンシャルを最大限に引き出す",
        description: "StudyVerseは、整理され、協力的で、知的な学習のためのオールインワンプラットフォームです。セッションを計画し、メモを取り、AIによる支援を受けましょう。",
        cta: "無料で学習を始める"
      },
      features: {
        title: "成功のために設計された機能",
        description: "学習で成功するために必要なすべてがここにあります。",
        organize: {
          title: "整理して計画",
          description: "学習計画を管理し、メモを取り、ポモドーロタイマーで集中力を維持します。"
        },
        ai: {
          title: "AI搭載ツール",
          description: "日本語の文章を修正し、質問に答え、スマートAIで音声を文字起こしします。"
        },
        collaborate: {
          title: "協力する",
          description: "グループセッションのために共有ホワイトボードを使い、チームプロジェクトの準備をします。"
        }
      },
      footer: "All rights reserved."
    },
    friends: {
        title: "フレンズ",
        description: "友達を管理して、新しい会話を始めましょう。",
        myFriends: "マイフレンズ",
        addFriend: "友達を追加",
        searchPlaceholder: "ユーザー名で検索...",
        search: "検索",
        noFriends: "まだ友達がいません。",
        startChatting: "チャットを始める",
        toasts: {
            success: {
                title: "成功",
                friendAdded: "友達を追加しました！",
                friendRemoved: "友達を削除しました。"
            },
            error: {
                title: "エラー",
                notFound: "ユーザーが見つかりません。",
                addFailed: "友達の追加に失敗しました。",
                removeFailed: "友達の削除に失敗しました。"
            }
        }
    },
    chat: {
        title: "チャット",
        placeholder: "メッセージを入力...",
        send: "送信",
        loading: "チャットを読み込み中...",
        noMessages: "まだメッセージはありません。挨拶してみましょう！"
    }
  }
};

export type Language = 'en' | 'ja';

type DeepPartial<T> = T extends object ? {
    [P in keyof T]?: DeepPartial<T[P]>;
} : T;

// This is a bit of a hack to make sure the t object is always fully typed
const defaultTranslations = translations.en;
export type TranslationType = typeof defaultTranslations;

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: TranslationType;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children, initialLanguage = 'en' }: { children: React.ReactNode, initialLanguage?: Language }) => {
  const [language, setLanguage] = useState<Language>(initialLanguage);

  useEffect(() => {
    setLanguage(initialLanguage);
  }, [initialLanguage]);

  const t = useMemo(() => {
    // Deep merge the selected language with the default English translations
    // This ensures that if a translation is missing in another language, it falls back to English
    const mergeTranslations = (defaultLang: any, selectedLang: any): TranslationType => {
      const result: any = { ...defaultLang };
      for (const key in selectedLang) {
        if (typeof selectedLang[key] === 'object' && selectedLang[key] !== null && !Array.isArray(selectedLang[key]) && defaultLang[key]) {
          result[key] = mergeTranslations(defaultLang[key], selectedLang[key]);
        } else {
          result[key] = selectedLang[key];
        }
      }
      return result;
    }
    return mergeTranslations(translations.en, translations[language] || translations.en);
  }, [language]);


  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

    