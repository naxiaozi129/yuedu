/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  MessageSquare, 
  User, 
  Users,
  CheckCircle2, 
  Award, 
  Sparkles, 
  Send, 
  BookMarked, 
  Flame, 
  ArrowRight, 
  ChevronRight, 
  GraduationCap, 
  Notebook, 
  Trash2, 
  RefreshCw, 
  BookmarkCheck, 
  FileText, 
  TrendingUp, 
  UserSquare2,
  Sword,
  Share2,
  Heart,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { DEFAULT_BOOKS } from './data/defaultBooks';
import { Book, ChatMessage, UserStats, AchievementBadge, MaterialItem, ImitationWork, BookMindMap } from './types';

export default function App() {
  // --- Selection State ---
  const [selectedBook, setSelectedBook] = useState<Book>(DEFAULT_BOOKS[0]);
  const [level, setLevel] = useState<'junior' | 'middle' | 'senior'>('middle');
  const [navTab, setNavTab] = useState<'guide' | 'portfolio' | 'growth'>('guide');

  // --- Sub-modes of companion Interaction ---
  const [chatMode, setChatMode] = useState<'chat' | 'roleplay' | 'story' | 'debate' | 'note-building'>('chat');

  // --- Chats & Dialogs ---
  const [chatsByBook, setChatsByBook] = useState<Record<string, ChatMessage[]>>({
    xiyouji: [
      {
        id: 'xy-init',
        sender: 'buddy',
        text: '嘿！小读者。我是你的启发式阅读搭子。最近我们在探讨《西游记》哦！你最喜欢书里哪一个角色，或者你觉得哪个情节让你感到疑问最大、最想不通呢？随便跟我聊聊，我不会评判对错，咱们一起聊明白！',
        timestamp: new Date().toLocaleTimeString(),
        thinking: '使用亲切温和的语气欢迎孩子，引导其挑起话题，并透露自己是一个会倾听、不评判的伙伴。'
      }
    ],
    littleprince: [
      {
        id: 'lp-init',
        sender: 'buddy',
        text: '你好，欢迎来到温柔的B612星球。我是你的星际阅历旅伴。你是否经常在想，为什么大人们总是喜欢数字，而小王子却最关心他的玫瑰花？在这个温馨的读书室里，告诉小王子你今天在想些什么吧？',
        timestamp: new Date().toLocaleTimeString(),
        thinking: '以充满星光与童真忧郁美的首语切入，引导孩子探寻《小王子》最核心的原意概念：纯真与大人的反差。'
      }
    ]
  });

  const [activeCharacterIndex, setActiveCharacterIndex] = useState<number>(0);
  const [activeStoryForkIndex, setActiveStoryForkIndex] = useState<number>(0);
  const [activeDebateIndex, setActiveDebateIndex] = useState<number>(0);

  const [inputVal, setInputVal] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [showThinkingMap, setShowThinkingMap] = useState<Record<string, boolean>>({});

  // --- Notebooks & Local Stats Store ---
  const [stats, setStats] = useState<UserStats>({
    rankName: '温文儒雅书生',
    points: 120,
    streakDays: 3,
    lastCheckInDate: null,
    totalDurationMinutes: 45,
    totalChatsCount: 6,
    badges: [
      { id: 'badge1', title: '西行初心', description: '读完第一本经典名著开启篇章', iconName: '🐒', unlocked: true, unlockedAt: '2026-06-10' },
      { id: 'badge2', title: '苏格拉底追问者', description: '在大师聊天中连续5次积极思索提问', iconName: '🦉', unlocked: true, unlockedAt: '2026-06-11' },
      { id: 'badge3', title: '妙笔生花', description: '获得一次90分以上的精彩仿写佳句评定', iconName: '✍️', unlocked: false },
      { id: 'badge4', title: '星宿审判辩手', description: '在智趣辩论赛中顺利陈述自己的独特观点', iconName: '🛡️', unlocked: false }
    ],
    imitationWorks: [
      {
        id: 'w-init-1',
        bookId: 'xiyouji',
        bookTitle: '西游记',
        technique: '对比与反衬法',
        original: '悟空性急毛躁，见怪就打；八戒偷懒怕事，见难就叫散伙；沙僧默默挑担，从无怨言。',
        prompt: '描写大扫除中两个性格截然相反的人。',
        copycatText: '大扫除时，班长雷厉风行，一会儿擦黑板一会儿拖地，忙得满头大汗；而小明却悠闲地玩着粉笔，慢条斯理地看着窗外发呆。',
        score: 92,
        evaluation: '### 🌟 绝佳的名师作品评点！\n\n小作家，你这一手对比和反衬写得活灵活现！\n- **闪光点**：“雷厉风行”和“慢条斯理”是一对绝配的反义词，直接将班长的责任感与小明的游离神态衬托得极具张力。\n- **微调建议**：可以在班长的动作和粉笔碎上加一点细微的声响描写，比如“粉笔吱吱作响”，段落会更显生动。加油！',
        date: '2026-06-11'
      }
    ],
    notebookMaterials: [
      {
        id: 'm-init-1',
        bookId: 'xiyouji',
        bookTitle: '西游记',
        content: '大智若愚，锲而不舍。唐僧西天求取真经靠的是其不屈执念。',
        source: '阅读搭子导语',
        category: '感悟',
        date: '2026-06-10'
      },
      {
        id: 'm-init-2',
        bookId: 'littleprince',
        bookTitle: '小王子',
        content: '“对我来说，你还只是一个小男孩，和千千万万个小男孩一模一样，但如果你驯服了我，我们就会彼此需要...”',
        source: '经典段落',
        category: '好句',
        date: '2026-06-11'
      }
    ],
    historyLogs: [
      { id: 'h1', date: '2026-06-09', durationMinutes: 15, bookTitle: '西游记' },
      { id: 'h2', date: '2026-06-10', durationMinutes: 20, bookTitle: '西游记' },
      { id: 'h3', date: '2026-06-11', durationMinutes: 10, bookTitle: '小王子' }
    ],
    reports: []
  });

  // --- Dynamically updated Knowledge Mindmap ---
  const [bookMindMaps, setBookMindMaps] = useState<Record<string, BookMindMap>>({
    xiyouji: {
      bookId: 'xiyouji',
      relationships: [
        { id: 'r1', name: '唐三藏', role: '师父', relation: '坚守信念的西行导师' },
        { id: 'r2', name: '孙悟空', role: '大徒弟', relation: '神通过人、急躁忠诚的主角' },
        { id: 'r3', name: '猪八戒', role: '二徒弟', relation: '幽默贪吃、常喊散伙的润滑剂' },
        { id: 'r4', name: '沙和尚', role: '三徒弟', relation: '老实厚道、专注挑担的坚守者' }
      ],
      conflicts: [
        { id: 'c1', title: '三打白骨精', desc: '善恶难辨。师徒由于偏见、信任危机导致悟空含冤离队。' },
        { id: 'c2', title: '芭蕉扇三调', desc: '借宿火焰山。在不可调和的阵营冲突中寻找沟通技巧。' }
      ],
      themes: ['团队合作', '信念与魔难', '降伏内心的燥热和杂念']
    },
    littleprince: {
      bookId: 'littleprince',
      relationships: [
        { id: 'r1', name: '小王子', role: 'B612主人', relation: '心系玫瑰的金色头发小行家' },
        { id: 'r2', name: '红玫瑰', role: '恋人', relation: '娇气而傲娇，不懂表达爱的花朵' },
        { id: 'r3', name: '金色狐狸', role: '导师', relation: '教会小王子“驯服”深意的朋友' },
        { id: 'r4', name: '飞行员', role: '倾听者', relation: '撒哈拉沙漠里的唯一成年知己' }
      ],
      conflicts: [
        { id: 'c1', title: '小行星的出走', desc: '因年轻不懂表达傲娇的爱，彼此伤害产生裂痕而离开。' },
        { id: 'c2', title: '五千朵玫瑰的困惑', desc: '在地球看到千篇一律的玫瑰，迷失在爱的独特性定义中。' }
      ],
      themes: ['驯服与责任', '大人的数字荒诞', '用眼睛看不见的东西']
    }
  });

  // --- Reading Note & Parent Report Generation States ---
  const [generatedNote, setGeneratedNote] = useState<{ title: string; content: string } | null>(null);
  const [isGeneratingNote, setIsGeneratingNote] = useState<boolean>(false);
  const [parentReport, setParentReport] = useState<{
    summary: string;
    coreStrengths: string[];
    recommendedBooks: string[];
    metrics: {
      criticalThinkingScore: number;
      vocabularyScore: number;
      literaryExpressionScore: number;
      curiosityScore: number;
    }
  } | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);

  // --- Teacher View States ---
  const [isTeacherView, setIsTeacherView] = useState<boolean>(false);
  const [teacherStudents, setTeacherStudents] = useState<any[]>([]);
  const [selectedTeacherStudentId, setSelectedTeacherStudentId] = useState<string>('student-1');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<any>(null);
  const [isLoadingStudents, setIsLoadingStudents] = useState<boolean>(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState<boolean>(false);
  const [teacherFeedbackInput, setTeacherFeedbackInput] = useState<string>('');
  const [isSendingFeedback, setIsSendingFeedback] = useState<boolean>(false);
  const [feedbackSuccessMsg, setFeedbackSuccessMsg] = useState<string>('');
  const [teacherSubTab, setTeacherSubTab] = useState<'chats' | 'imitations' | 'materials' | 'feedback'>('chats');
  const [teacherFeedbacks, setTeacherFeedbacks] = useState<any[]>([]);
  const [unreadFeedbackCount, setUnreadFeedbackCount] = useState<number>(0);

  // Sync current student's performance logs and chat lists to the backend in real-time
  useEffect(() => {
    const syncStudentData = async () => {
      try {
        await fetch('/api/teacher/student/student-1/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stats,
            chatsByBook,
            activeBook: selectedBook.title
          })
        });
      } catch (e) {
        console.error('Failed to sync student stats with teacher backend:', e);
      }
    };
    syncStudentData();
  }, [stats, chatsByBook, selectedBook]);

  // Periodically fetch the latest teacher feedbacks on the student side
  const fetchTeacherFeedback = async () => {
    try {
      const res = await fetch('/api/student/student-1/feedback');
      if (res.ok) {
        const data = await res.json();
        if (data.length > teacherFeedbacks.length) {
          setUnreadFeedbackCount(prev => prev + (data.length - teacherFeedbacks.length));
        }
        setTeacherFeedbacks(data);
      }
    } catch (e) {
      console.error('Failed to fetch teacher feedback:', e);
    }
  };

  useEffect(() => {
    fetchTeacherFeedback();
    const interval = setInterval(fetchTeacherFeedback, 5000);
    return () => clearInterval(interval);
  }, [teacherFeedbacks.length]);

  // Fetch the student rosters for the classes
  const fetchTeacherStudents = async () => {
    setIsLoadingStudents(true);
    try {
      const res = await fetch('/api/teacher/students');
      if (res.ok) {
        const data = await res.json();
        setTeacherStudents(data);
      }
    } catch (e) {
      console.error('Failed to fetch teacher students:', e);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  // Fetch the complete educational folder for a single kid
  const fetchStudentDossier = async (studentId: string) => {
    setIsLoadingDetail(true);
    try {
      const res = await fetch(`/api/teacher/student/${studentId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedStudentDetail(data);
      }
    } catch (e) {
      console.error('Failed to fetch student dossier:', e);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  useEffect(() => {
    if (isTeacherView) {
      fetchTeacherStudents();
    }
  }, [isTeacherView]);

  useEffect(() => {
    if (isTeacherView && selectedTeacherStudentId) {
      fetchStudentDossier(selectedTeacherStudentId);
      setFeedbackSuccessMsg('');
    }
  }, [isTeacherView, selectedTeacherStudentId]);

  const handleSendTeacherFeedback = async () => {
    if (!teacherFeedbackInput.trim() || isSendingFeedback) return;
    setIsSendingFeedback(true);
    try {
      const res = await fetch(`/api/teacher/student/${selectedTeacherStudentId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: teacherFeedbackInput,
          from: '梁静老师（星河领读班主任）'
        })
      });
      if (res.ok) {
        setTeacherFeedbackInput('');
        setFeedbackSuccessMsg('✨ 名师关怀寄语发布成功！该点评已即时投递到孩子的阅读大厅 🌟');
        fetchStudentDossier(selectedTeacherStudentId);
        fetchTeacherStudents();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSendingFeedback(false);
    }
  };

  // --- Clipboard popups ---
  const [selectedVocab, setSelectedVocab] = useState<any | null>(null);

  // --- Imitation Form state ---
  const [activeWritingForm, setActiveWritingForm] = useState<string | null>(null);
  const [imitationInputs, setImitationInputs] = useState<Record<string, string>>({});
  const [evaluatingImitationId, setEvaluatingImitationId] = useState<string | null>(null);

  const endOfChatRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on updates
  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatsByBook, chatMode]);

  const activeChats = chatsByBook[selectedBook.id] || [];

  // --- Handlers: Socratic Chat and Interactive Dialog ---
  const handleSendMessage = async (textToSend?: string) => {
    const rawVal = textToSend !== undefined ? textToSend : inputVal;
    if (!rawVal.trim() || isSending) return;

    if (textToSend === undefined) {
      setInputVal('');
    }

    const newMessage: ChatMessage = {
      id: `m-u-${Date.now()}`,
      sender: 'user',
      text: rawVal,
      timestamp: new Date().toLocaleTimeString()
    };

    // Update state locally first
    const updatedChats = [...activeChats, newMessage];
    setChatsByBook(prev => ({
      ...prev,
      [selectedBook.id]: updatedChats
    }));

    setIsSending(true);

    try {
      let extraPrompt = '';
      let charName = '';
      let charPrompt = '';

      if (chatMode === 'roleplay') {
        const char = selectedBook.roleplayCharacters[activeCharacterIndex];
        charName = char.roleName;
        charPrompt = char.prompt;
      } else if (chatMode === 'story') {
        const fork = selectedBook.customForks[activeStoryForkIndex];
        extraPrompt = `关于分支改写设定: ${fork.scenario}. 任务详情: ${fork.prompt}`;
      } else if (chatMode === 'debate') {
        const debate = selectedBook.debateTopics[activeDebateIndex];
        extraPrompt = `辩论题目: ${debate.topic}. 你的反方辩友核心立场: ${debate.partnerPosition}. 引导指令: ${debate.prompt}`;
      }

      const res = await fetch('/api/reading/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: selectedBook.id,
          bookTitle: selectedBook.title,
          messages: updatedChats,
          mode: chatMode,
          characterId: chatMode === 'roleplay' ? selectedBook.roleplayCharacters[activeCharacterIndex].id : undefined,
          characterName: charName,
          characterPrompt: charPrompt,
          level: level,
          extraPrompt
        })
      });

      if (!res.ok) {
        throw new Error('网络连接不顺畅');
      }

      const data = await res.json();
      const socraticReply: ChatMessage = {
        id: `m-b-${Date.now()}`,
        sender: chatMode === 'roleplay' ? 'character' : 'buddy',
        text: data.text || '哎呀，老师的大脑星河有些闪烁，我们重新换个话题聊聊吧！',
        timestamp: new Date().toLocaleTimeString(),
        thinking: data.thinking || '由于模型输出解析偏离，降级输出友好提示。'
      };

      // If Gemini returned a Mind Map update suggestion, merge it beautifully!
      if (data.mapUpdate) {
        setBookMindMaps(prev => {
          const currentMap = prev[selectedBook.id] || { bookId: selectedBook.id, relationships: [], conflicts: [], themes: [] };
          const relationships = [...currentMap.relationships];
          const conflicts = [...currentMap.conflicts];
          const themes = [...currentMap.themes];

          if (data.mapUpdate.relationships) {
            data.mapUpdate.relationships.forEach((newR: any) => {
              if (!relationships.some(r => r.name === newR.name)) {
                relationships.push(newR);
              }
            });
          }
          if (data.mapUpdate.conflicts) {
            data.mapUpdate.conflicts.forEach((newC: any) => {
              if (!conflicts.some(c => c.title === newC.title)) {
                conflicts.push(newC);
              }
            });
          }
          if (data.mapUpdate.themes) {
            data.mapUpdate.themes.forEach((newT: string) => {
              if (!themes.includes(newT)) {
                themes.push(newT);
              }
            });
          }

          return { ...prev, [selectedBook.id]: { bookId: selectedBook.id, relationships, conflicts, themes } };
        });
      }

      setChatsByBook(prev => ({
        ...prev,
        [selectedBook.id]: [...updatedChats, socraticReply]
      }));

      // Increment total message counts & points
      setStats(prev => ({
        ...prev,
        points: prev.points + 2,
        totalChatsCount: prev.totalChatsCount + 1
      }));

    } catch (err) {
      console.error(err);
      const fallbackReply: ChatMessage = {
        id: `m-err-${Date.now()}`,
        sender: 'buddy',
        text: '太神奇啦！你的这一番奇思妙想引发了阅读大本营的脑暴（网络拥堵中），你能再跟我深一步聊聊吗？或者点击下方的提示词库！',
        timestamp: new Date().toLocaleTimeString(),
        thinking: '网络延迟降级，提示孩子再次表达意见。'
      };
      setChatsByBook(prev => ({
        ...prev,
        [selectedBook.id]: [...updatedChats, fallbackReply]
      }));
    } finally {
      setIsSending(false);
    }
  };

  // --- Socratic Sparker: Make AI ask child a question to unblock ---
  const handleSparkQuestion = () => {
    let sparkPrompt = '';
    if (chatMode === 'chat') {
      sparkPrompt = '不知道说点啥。请用极其有趣的、脑洞大开的方式，根据我们目前所在的段落章回，主动向我发起一个精彩的读书追问。';
    } else if (chatMode === 'roleplay') {
      sparkPrompt = `大圣/小王子，你有什么关于你冒险故事的秘密要亲口向我透露吗？请立刻向我发问，考考我！`;
    } else if (chatMode === 'debate') {
      sparkPrompt = '我准备好了！请马上抛出你的反方辩词重弹，挑战一下我的论点。';
    } else {
      sparkPrompt = '我今天有点词穷啦，快主动问我一个小问题吧！';
    }
    handleSendMessage(sparkPrompt);
  };

  // --- Handlers: Imitation evaluations ---
  const handleSubmitImitation = async (techniqueItem: any) => {
    const userText = imitationInputs[techniqueItem.id] || '';
    if (!userText.trim()) return;

    setEvaluatingImitationId(techniqueItem.id);

    try {
      const response = await fetch('/api/reading/evaluate-imitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: selectedBook.title,
          technique: techniqueItem.technique,
          original: techniqueItem.sample,
          imitationText: userText
        })
      });

      const data = await response.ok ? await response.json() : { score: 85, evaluation: '评估失败降级' };

      // Add to stats portfolio
      const newImitation: ImitationWork = {
        id: `iw-${Date.now()}`,
        bookId: selectedBook.id,
        bookTitle: selectedBook.title,
        technique: techniqueItem.technique,
        original: techniqueItem.sample,
        prompt: techniqueItem.imitationPrompt,
        copycatText: userText,
        score: data.score,
        evaluation: data.evaluation,
        date: new Date().toISOString().split('T')[0]
      };

      setStats(prev => {
        // Unlock badge if high score
        const badges = [...prev.badges];
        if (data.score >= 90) {
          const badgeIndex = badges.findIndex(b => b.id === 'badge3');
          if (badgeIndex !== -1 && !badges[badgeIndex].unlocked) {
            badges[badgeIndex] = { ...badges[badgeIndex], unlocked: true, unlockedAt: new Date().toISOString().split('T')[0] };
          }
        }

        return {
          ...prev,
          points: prev.points + 15, // Gain 15 points for completing imitation!
          imitationWorks: [newImitation, ...prev.imitationWorks],
          badges
        };
      });

      // Clear layout state for this technique
      setImitationInputs(prev => ({ ...prev, [techniqueItem.id]: '' }));
      setActiveWritingForm(null);

      // Instantly switch tabs to Outputs so kids can see their masterpiece!
      setNavTab('portfolio');

    } catch (e) {
      console.error(e);
    } finally {
      setEvaluatingImitationId(null);
    }
  };

  // --- Handlers: Reading Note (手抄报) Synthesizer ---
  const handleGenerateReadingNote = async () => {
    setIsGeneratingNote(true);
    try {
      const response = await fetch('/api/reading/generate-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: selectedBook.title,
          chatHistory: activeChats,
          materials: stats.notebookMaterials.filter(m => m.bookId === selectedBook.id),
          imitations: stats.imitationWorks.filter(i => i.bookId === selectedBook.id)
        })
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedNote(data);
      } else {
        setGeneratedNote({
          title: `《${selectedBook.title}》星梦成长手抄报`,
          content: `### 🌟 经典成长画轴\n\n小读者你今天在《${selectedBook.title}》的阅读长廊中留下了宝贵的脚印！你和小伙伴讨论了多次，收获了丰厚的词汇材料。继续保持求知之心！`
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingNote(false);
    }
  };

  // --- Handlers: Generates Parents Weekly Report ---
  const handleGenerateParentReport = async () => {
    setIsGeneratingReport(true);
    try {
      const response = await fetch('/api/reading/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatCount: stats.totalChatsCount,
          stats: stats,
          recentMessages: activeChats.slice(-6),
          bookTitles: Array.from(new Set([selectedBook.title, ...stats.imitationWorks.map(i => i.bookTitle)]))
        })
      });

      if (response.ok) {
        const data = await response.json();
        setParentReport(data);

        // Update score chart dynamically based on Gemini evaluation!
        setStats(prev => {
          // Unlock badge if they did a comprehensive diagnostic debate
          const badges = [...prev.badges];
          const badgeIndex = badges.findIndex(b => b.id === 'badge4');
          if (badgeIndex !== -1 && !badges[badgeIndex].unlocked) {
            badges[badgeIndex] = { ...badges[badgeIndex], unlocked: true, unlockedAt: new Date().toISOString().split('T')[0] };
          }

          return { ...prev, badges };
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // --- Clip-it: Add vocabulary or material sentences cards to Clipboard book ---
  const handleClipToNotebook = (content: string, origin: string, category: '好词' | '好句' | '人物素材' | '感悟') => {
    const newItem: MaterialItem = {
      id: `mi-${Date.now()}`,
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      content,
      source: origin,
      category,
      date: new Date().toISOString().split('T')[0]
    };

    setStats(prev => ({
      ...prev,
      points: prev.points + 5, // clip gives 5 points!
      notebookMaterials: [newItem, ...prev.notebookMaterials]
    }));

    // Trigger basic alert notification layout
    alert(`🎉 已成功扣入素材本！分类：[${category}]`);
  };

  // --- Actions: Gamified Check in ---
  const handleCheckIn = () => {
    const today = new Date().toISOString().split('T')[0];
    if (stats.lastCheckInDate === today) {
      alert('🌟 你今天已经打过卡啦！明天记得再来，和小伙伴一起成长哦！');
      return;
    }
    setStats(prev => ({
      ...prev,
      streakDays: prev.streakDays + 1,
      points: prev.points + 20,
      lastCheckInDate: today
    }));
    alert('🎉 打卡成功！积分 +20！保持你的每天读书好习惯！');
  };

  // Map of category icon tabs
  const getCategoryColor = (cat: '好词' | '好句' | '人物素材' | '感悟') => {
    switch (cat) {
      case '好词': return 'bg-sky-50 text-sky-600 border-sky-200';
      case '好句': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case '人物素材': return 'bg-amber-50 text-amber-600 border-amber-200';
      case '感悟': return 'bg-purple-50 text-purple-600 border-purple-200';
    }
  };

  const renderTeacherWorkspace = () => {
    return (
      <div className="space-y-6 animate-fade-in font-sans" id="teacher-workspace">
        {/* BANNER HEADER */}
        <div className="bg-gradient-to-r from-emerald-800 via-indigo-900 to-indigo-950 text-white rounded-3xl p-6 shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full">
              🧑‍🏫 班级智慧领读大屏 | Class Compass
            </span>
            <h2 className="text-2xl font-black mt-2">语文经典导读·特级名师工作站</h2>
            <p className="text-xs text-gray-200 mt-1 max-w-xl leading-relaxed">
              在此实时查阅学生与 AI 星河伴读搭子的苏格拉底式对话。结合多维素养雷达、仿写批注履历，深度关怀并撰写您的独家关怀寄语。
            </p>
          </div>
          
          {/* Bento Grid Header stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
            <div className="bg-white/5 backdrop-blur-sm p-3.5 rounded-2xl border border-white/5">
              <span className="text-[10px] text-gray-300 font-medium block">全班学生总数</span>
              <span className="text-2xl font-extrabold text-emerald-400 mt-1 block">4 人</span>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-3.5 rounded-2xl border border-white/5">
              <span className="text-[10px] text-gray-300 font-medium block font-sans">平均伴读积分</span>
              <span className="text-2xl font-extrabold text-[#FBBF24] mt-1 block font-sans">162 <span className="text-xs font-normal text-gray-300">pt</span></span>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-3.5 rounded-2xl border border-white/5">
              <span className="text-[10px] text-gray-300 font-medium block">连续打卡平均</span>
              <span className="text-2xl font-extrabold text-sky-400 mt-1 block font-sans">4.3 <span className="text-xs font-normal text-gray-300">天</span></span>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-3.5 rounded-2xl border border-white/5">
              <span className="text-[10px] text-gray-300 font-medium block">已发教师批语</span>
              <span className="text-2xl font-extrabold text-[#EC4899] mt-1 block font-sans">
                {teacherStudents.reduce((acc, curr) => acc + (curr.feedbackCount || 0), 0)} 人次
              </span>
            </div>
          </div>
          <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 select-none pointer-events-none bg-gradient-to-l from-white/20 to-transparent flex items-center justify-center">
            <GraduationCap className="w-48 h-48 text-white" />
          </div>
        </div>

        {/* DOUBLE COLUMN PANEL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT CHANNELS: STUDENT LIST */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#eaeaea] shadow-sm p-4 h-full">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest mb-3 flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>全班读书档案册 (学生名册)</span>
            </h3>

            {isLoadingStudents ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400 text-xs gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                <span>载入班级名册中...</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {teacherStudents.map((student) => {
                  const isSelected = selectedTeacherStudentId === student.id;
                  const gradeMap = { junior: '低年级', middle: '中年级', senior: '高年级' };
                  return (
                    <div
                      key={student.id}
                      onClick={() => setSelectedTeacherStudentId(student.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer select-none flex items-center justify-between ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-sm'
                          : 'border-[#eaeaea] hover:bg-gray-50/55 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl leading-none bg-gray-50 p-1.5 rounded-xl border border-gray-100">
                          {student.avatar || '🎒'}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-bold text-gray-900">{student.name}</h4>
                            <span className="text-[8.5px] px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold scale-95 font-sans">
                              {gradeMap[student.grade] || student.grade}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1">
                            当前阅读：<span className="text-gray-600 font-medium">{student.activeBook}</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-emerald-700 font-extrabold text-[13px] block font-sans">
                          {student.points} <span className="text-[9px] font-normal text-gray-400">分</span>
                        </span>
                        <span className="text-[9px] text-gray-405 block mt-0.5 font-sans">
                          活动量: {student.totalChatsCount} 次聊书
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            <div className="bg-[#FAF9F5] border border-dashed border-amber-200 p-3 rounded-2xl mt-4 text-[10px] text-amber-900 leading-relaxed font-normal">
              📌 <b>实时直连机制：</b> 只要学生在“学生伴学舱”里进行任何聊书、仿写或日课打卡行为，系统都会将数据即时同步到教师后台，让您直接掌握真实进度！
            </div>
          </div>

          {/* RIGHT PANELS: DETAILED ANALYSIS */}
          <div className="lg:col-span-8 flex flex-col bg-white rounded-3xl border border-[#eaeaea] shadow-sm overflow-hidden min-h-[500px]">
            {isLoadingDetail ? (
              <div className="flex-1 flex flex-col items-center justify-center py-24 text-gray-400 text-xs gap-2">
                <RefreshCw className="w-8 h-8 animate-spin text-indigo-600" />
                <span>载入该学生详细档案中...</span>
              </div>
            ) : selectedStudentDetail ? (
              <div className="flex flex-col flex-1 animate-fade-in">
                {/* Selected Student Banner Info */}
                <div className="bg-gray-55 border-b border-gray-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-1.5 bg-white rounded-2xl border border-gray-150 shadow-sm">
                      {selectedStudentDetail.avatar}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <span>{selectedStudentDetail.name}</span>
                        <span className="text-xs bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full scale-90">
                          {selectedStudentDetail.stats?.rankName || '积极伴读者'}
                        </span>
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-1 font-sans">
                        累计伴读时长: <b className="text-gray-700">{selectedStudentDetail.totalDurationMinutes} 分钟</b> | 
                        连续打卡: <b className="text-gray-700">{selectedStudentDetail.streakDays} 天</b> | 
                        当前探讨：<b className="text-indigo-900">{selectedStudentDetail.activeBook}</b>
                      </p>
                    </div>
                  </div>

                  {/* Multi-sub tabs within single student inspector */}
                  <div className="flex flex-wrap bg-white border border-gray-200 p-1 rounded-xl shadow-inner self-start sm:self-center gap-0.5">
                    <button
                      onClick={() => setTeacherSubTab('chats')}
                      className={`px-3 py-1.5 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                        teacherSubTab === 'chats' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-655 hover:bg-gray-50'
                      }`}
                    >
                      聊书日志 ({selectedStudentDetail.stats?.totalChatsCount || 3})
                    </button>
                    <button
                      onClick={() => setTeacherSubTab('imitations')}
                      className={`px-3 py-1.5 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                        teacherSubTab === 'imitations' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-655 hover:bg-gray-50'
                      }`}
                    >
                      创意仿写 ({selectedStudentDetail.stats?.imitationWorks?.length || 0})
                    </button>
                    <button
                      onClick={() => setTeacherSubTab('materials')}
                      className={`px-3 py-1.5 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                        teacherSubTab === 'materials' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-655 hover:bg-gray-50'
                      }`}
                    >
                      好词句笔记本 ({selectedStudentDetail.stats?.notebookMaterials?.length || 0})
                    </button>
                    <button
                      onClick={() => setTeacherSubTab('feedback')}
                      className={`px-3 py-1.5 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                        teacherSubTab === 'feedback' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-655 hover:bg-gray-50'
                      }`}
                    >
                      名师评点致信 ({selectedStudentDetail.teacherFeedback?.length || 0})
                    </button>
                  </div>
                </div>

                {/* Main scrollable body for Student Details */}
                <div className="p-5 flex-1 overflow-y-auto max-h-[600px] bg-white">
                  
                  {/* TAB 1: SOCRATIC CHATS LOGS */}
                  {teacherSubTab === 'chats' && (
                    <div className="space-y-4 animate-fade-in text-left">
                      <div className="bg-sky-50/50 border border-sky-100 rounded-2xl p-3.5 mb-2.5">
                        <h4 className="text-xs font-bold text-sky-950 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-sky-505" />
                          <span>苏格拉底对话内魔透视</span>
                        </h4>
                        <p className="text-[10px] text-sky-700 mt-1 leading-relaxed">
                          系统展示了该学生最近与 AI 的对话记录。您能点开查看“设计启发意图”，查阅领读 AI 是如何做苏格拉底式铺垫并做正向追问引导的。
                        </p>
                      </div>

                      {(() => {
                        // Extract all messages from chatsByBook
                        const allChats: any[] = [];
                        Object.keys(selectedStudentDetail.chatsByBook || {}).forEach(bookKey => {
                          const chats = selectedStudentDetail.chatsByBook[bookKey] || [];
                          chats.forEach((c: any) => {
                            allChats.push({ ...c, bookKey });
                          });
                        });

                        if (allChats.length === 0) {
                          return (
                            <div className="text-center py-12 text-xs text-gray-400 border border-dashed rounded-xl">
                              该学生尚未进行聊书对谈
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-4">
                            {allChats.map((msg: any) => {
                              const isUser = msg.sender === 'user';
                              return (
                                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                                  <div className="flex items-center gap-1.5 mb-1 text-[10px] text-gray-400">
                                    <span className="font-bold">{isUser ? '学生' : '启发式AI搭子'}</span>
                                    <span>•</span>
                                    <span>{msg.timestamp || '已记录'}</span>
                                    {!isUser && (
                                      <span className="bg-amber-100 text-amber-900 px-1 rounded scale-90 font-bold text-[8.5px]">
                                        苏格拉底思考链
                                      </span>
                                    )}
                                  </div>

                                  <div className={`p-3 rounded-2xl text-xs max-w-[85%] leading-relaxed whitespace-pre-line ${
                                    isUser 
                                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                                      : 'bg-gray-100 text-gray-800 rounded-tl-none font-normal'
                                  }`}>
                                    {msg.text}
                                  </div>

                                  {/* Render Socratic Thinking internally inside helper wrapper */}
                                  {!isUser && msg.thinking && (
                                    <div className="w-[85%] bg-amber-50/70 border border-dashed border-amber-200 p-2.5 rounded-xl mt-1.5 text-[10.5px] text-amber-950 font-normal leading-relaxed text-left">
                                      <span className="font-bold text-amber-800 block mb-0.5 flex items-center gap-1 text-[11px]">
                                        <Lightbulb className="w-3.5 h-3.5" />
                                        <span>阅读心理分析与启发教学设计意图：</span>
                                      </span>
                                      <p className="italic text-amber-900/90">{msg.thinking}</p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* TAB 2: IMITATIONS WORKS LIST */}
                  {teacherSubTab === 'imitations' && (
                    <div className="space-y-4 animate-fade-in text-left">
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3.5 mb-2.5">
                        <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-1">
                          <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                          <span>佳句仿写大作本与名师AI评定</span>
                        </h4>
                        <p className="text-[10px] text-emerald-700 mt-1 leading-relaxed">
                          记录孩子在阅读到名著典故句段时主动进行的创意仿写。AI 名家大本营会自动结合其在修辞运用、语气反衬以及画面描写等方面给出的精确评估！
                        </p>
                      </div>

                      {(!selectedStudentDetail.stats?.imitationWorks || selectedStudentDetail.stats.imitationWorks.length === 0) ? (
                        <div className="text-center py-12 text-xs text-gray-450 border border-dashed border-gray-150 rounded-2xl bg-gray-50/50">
                          该学生目前在伴学舱中还没有提交过仿作。您可以鼓励学生在佳句卡片侧边进行“挑战仿写”！
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {selectedStudentDetail.stats.imitationWorks.map((work: any) => (
                            <div 
                              key={work.id}
                              className="bg-white border border-[#ececec] rounded-2xl p-4 shadow-sm"
                            >
                              <div className="flex justify-between items-start border-b border-dashed border-gray-100 pb-2.5 mb-3">
                                <div>
                                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                    {work.technique}
                                  </span>
                                  <h4 className="text-xs font-bold text-gray-800 mt-1.5">
                                    经典来源书目：《{work.bookTitle}》
                                  </h4>
                                </div>
                                
                                <div className="text-right">
                                  <span className="text-[9px] text-gray-400 block font-normal font-sans">特级批改综合评定分</span>
                                  <span className="text-rose-500 font-extrabold text-2xl leading-none font-sans">{work.score}<span className="text-xs text-gray-400 font-normal">分</span></span>
                                </div>
                              </div>

                              <div className="space-y-2 text-[11px] text-gray-600 mb-3.5">
                                <p className="bg-gray-50/70 p-2 rounded-lg border border-dashed leading-relaxed">
                                  <span className="font-bold text-gray-800">📖 经典原句：</span>
                                  {work.original}
                                </p>
                                <p className="bg-emerald-50/15 p-2.5 rounded-lg border border-dashed border-emerald-100/80 leading-relaxed font-bold text-emerald-950">
                                  <span className="font-bold text-emerald-800 block mb-0.5 text-xs">📝 孩子仿写的句子：</span>
                                  {work.copycatText}
                                </p>
                              </div>

                              <div className="bg-[#FCFDFD] p-3 rounded-xl border border-dashed border-emerald-150 text-xs text-left">
                                <span className="font-bold text-emerald-800 flex items-center gap-1 mb-1 text-[11px]">
                                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>特级导师AI批阅回执（名师悄悄话及深度赏析）：</span>
                                </span>
                                <div className="text-[10.5px] leading-relaxed text-emerald-950 whitespace-pre-line p-1">
                                  {work.evaluation}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: NOTEBOOK CLIPPINGS */}
                  {teacherSubTab === 'materials' && (
                    <div className="space-y-4 animate-fade-in text-left">
                      <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-3.5 mb-2.5">
                        <h4 className="text-xs font-bold text-purple-950 flex items-center gap-1">
                          <Notebook className="w-4 h-4 text-purple-600" />
                          <span>摘星采集笔记本 (好词好句收藏夹)</span>
                        </h4>
                        <p className="text-[10px] text-purple-700 mt-1 leading-relaxed font-sans">
                          孩子在阅读对话时觉得触动心弦、并在经典篇目中主动收录的词汇积累和启发感悟手札。
                        </p>
                      </div>

                      {(!selectedStudentDetail.stats?.notebookMaterials || selectedStudentDetail.stats.notebookMaterials.length === 0) ? (
                        <div className="text-center py-12 text-xs text-gray-400 border border-dashed rounded-2xl bg-gray-50/20">
                          学生目前笔记本中还没有采摘任何读书卡片。
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {selectedStudentDetail.stats.notebookMaterials.map((item: any) => (
                            <div 
                              key={item.id}
                              className="bg-white border p-3 rounded-2xl border-[#ececec] relative overflow-hidden flex flex-col justify-between shadow-sm"
                            >
                              <div className="mb-2">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                                  item.category === '好词' ? 'bg-sky-50 text-sky-600 border-sky-100' :
                                  item.category === '好句' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                  item.category === '人物素材' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                  'bg-purple-50 text-purple-600 border-purple-100'
                                }`}>
                                  {item.category}
                                </span>
                                <p className="text-xs font-bold text-gray-800 leading-relaxed mt-2 p-1 bg-gray-50/30 rounded border border-gray-50">
                                  “{item.content}”
                                </p>
                              </div>

                              <div className="border-t border-dashed border-gray-100 pt-2 flex items-center justify-between text-[9px] text-gray-400">
                                <span className="font-medium">出自：《{item.bookTitle}》 | {item.source}</span>
                                <span className="font-sans text-gray-300">{item.date}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 4: TEACHER MESSAGES FEEDBACK TERMINAL */}
                  {teacherSubTab === 'feedback' && (
                    <div className="space-y-4 animate-fade-in text-left">
                      
                      {/* FEEDBACK WRITING TERMINAL CONTROLS */}
                      <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-2xl border border-indigo-150 p-4">
                        <h4 className="text-xs font-bold text-indigo-950 flex items-center gap-1.5 mb-2">
                          <GraduationCap className="w-4.5 h-4.5 text-indigo-700 animate-pulse" />
                          <span>投递名师专属温情批注寄语</span>
                        </h4>
                        <p className="text-[10px] text-indigo-700/85 leading-relaxed font-sans mb-3 font-normal">
                          给 <b>{selectedStudentDetail.name}</b> 录入您的班主任评语。这些关怀建议会在学生伴学舱以闪亮的信件窗口即时向学生发出通知提醒，极大调动学习能动性。
                        </p>

                        <div className="space-y-2.5">
                          <textarea
                            value={teacherFeedbackInput}
                            onChange={(e) => setTeacherFeedbackInput(e.target.value)}
                            placeholder="例如：孩子，你在《西游记》聊书过程中关于孙悟空‘金箍圈’的辩论非常精彩！老师不仅看到了你词汇量的爆发，更感受到了你心怀平等和正义。愿你继续探索，做个博学求真的小小思想家，老师给你打个漂亮的100分！🌟"
                            className="w-full bg-white border border-indigo-200/80 rounded-xl p-3 text-xs leading-relaxed text-indigo-950/90 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-indigo-300 min-h-[90px]"
                          />

                          {feedbackSuccessMsg && (
                            <div className="bg-[#ECFDF5] border border-emerald-200 text-emerald-800 text-[10px] font-bold p-2.5 px-3 rounded-lg leading-relaxed animate-fade-in">
                              {feedbackSuccessMsg}
                            </div>
                          )}

                          <div className="flex justify-end">
                            <button
                              onClick={handleSendTeacherFeedback}
                              disabled={isSendingFeedback || !teacherFeedbackInput.trim()}
                              className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all disabled:opacity-40 select-none flex items-center gap-1.5 cursor-pointer shadow"
                            >
                              {isSendingFeedback ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  <span>正在投递中...</span>
                                </>
                              ) : (
                                <>
                                  <Send className="w-3.5 h-3.5" />
                                  <span>发送关怀回信给孩子 🌟</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* HISTORICAL FEEDBACK SENT */}
                      <div>
                        <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2.5 font-sans">
                          寄信及批语历史收录 ({selectedStudentDetail.teacherFeedback?.length || 0})
                        </h4>

                        {!selectedStudentDetail.teacherFeedback || selectedStudentDetail.teacherFeedback.length === 0 ? (
                          <div className="text-center py-6 text-xs text-gray-400 border border-dashed rounded-xl bg-gray-50/50">
                            您尚未向该位学生发送过任何寄语批注。
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {selectedStudentDetail.teacherFeedback.map((fb: any) => (
                              <div key={fb.id} className="bg-[#FAF9F5]/40 border rounded-xl p-3 text-xs leading-relaxed relative border-gray-150">
                                <span className="absolute top-2.5 right-3 text-[9px] text-[#A1A1AA] font-sans">{fb.date}</span>
                                <h5 className="font-bold text-indigo-900 border-b border-dashed border-gray-100 pb-1 mb-1.5 flex items-center gap-1">
                                  <span>✒️ {fb.from}</span>
                                </h5>
                                <p className="text-gray-700 whitespace-pre-wrap font-normal italic">
                                  “{fb.text}”
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-24 text-gray-400 text-xs text-center border border-dashed border-gray-150 bg-gray-50 m-5 rounded-2xl">
                <Users className="w-12 h-12 text-gray-300 mb-2.5 animate-pulse" />
                <span>请从左侧班级名册中选择一位学生<br />以展示其完整的苏格拉底导学画像档案。</span>
              </div>
            )}
          </div>

        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#333] font-sans antialiased selection:bg-amber-200" id="main-view-container">
      {/* HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-amber-100 shadow-sm px-6 py-3" id="header-bar">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-white shadow-md shadow-amber-300">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-amber-900 to-indigo-950 bg-clip-text text-transparent">「阅读搭子」启发式童伴室</h1>
              <p className="text-xs text-amber-800/80">会提问、会倾听、会拓展，引导孩子自己想明白！</p>
            </div>
          </div>

          {/* Quick Stats Toolbar */}
          <div className="flex items-center flex-wrap gap-3">
            {/* Level Selector */}
            <div className="bg-[#FAF9F5] p-1 rounded-xl border border-amber-200 flex items-center gap-1 shadow-inner">
              <button 
                onClick={() => setLevel('junior')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${level === 'junior' ? 'bg-amber-500 text-white shadow-sm' : 'text-amber-800 hover:bg-amber-50'}`}
              >
                🚀 低年级 (6-9岁)
              </button>
              <button 
                onClick={() => setLevel('middle')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${level === 'middle' ? 'bg-sky-500 text-white shadow-sm' : 'text-sky-800 hover:bg-sky-50'}`}
              >
                🎒 中年级 (10-12岁)
              </button>
              <button 
                onClick={() => setLevel('senior')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${level === 'senior' ? 'bg-indigo-600 text-white shadow-sm' : 'text-indigo-800 hover:bg-indigo-50'}`}
              >
                🎓 高年级 (13岁+)
              </button>
            </div>

            {/* Daily Check-in */}
            <button 
              onClick={handleCheckIn}
              className="flex items-center gap-1 text-xs font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1.5 rounded-xl hover:shadow-md transition-all active:scale-95"
            >
              <Flame className="w-3.5 h-3.5 fill-current animate-bounce" />
              <span>日课打卡 {stats.streakDays}天</span>
            </button>

            {/* Exp badges */}
            <div className="flex items-center bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-1.5 text-xs text-indigo-950 font-semibold gap-1.5">
              <Award className="w-3.5 h-3.5 text-indigo-600 animate-spin-slow" />
              <span>积分: <b className="text-indigo-600 font-bold">{stats.points}</b></span>
              <span className="text-indigo-300">|</span>
              <span>{stats.rankName}</span>
            </div>

            {/* Teacher View toggle switch */}
            <button
              onClick={() => {
                setIsTeacherView(prev => !prev);
              }}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer select-none active:scale-95 ${
                isTeacherView
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-800 text-white shadow-md border-emerald-900'
                  : 'bg-[#EFF6FF] border border-blue-200 text-blue-700 hover:bg-blue-100/50 shadow-sm'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>{isTeacherView ? '返回学生伴学舱 🎒' : '切换教师工作台 👨‍🏫'}</span>
              {!isTeacherView && unreadFeedbackCount > 0 && (
                <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded-full animate-bounce font-normal">
                  最新批阅!
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6" id="main-content">
        {isTeacherView ? (
          renderTeacherWorkspace()
        ) : (
          <>
            {/* ROW 1: SHELF CARDS SELECTOR */}
        <div className="mb-6" id="shelf-row">
          <p className="text-sm font-bold text-amber-900 mb-2.5 flex items-center gap-1.5">
            <BookMarked className="w-4 h-4 text-amber-600" />
            <span>我正在共读的书目：</span>
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEFAULT_BOOKS.map((book) => {
              const isActive = selectedBook.id === book.id;
              return (
                <div 
                  key={book.id}
                  onClick={() => {
                    setSelectedBook(book);
                    // Reset character select or prompts accordingly
                    setActiveCharacterIndex(0);
                    setActiveStoryForkIndex(0);
                    setActiveDebateIndex(0);
                  }}
                  className={`relative overflow-hidden rounded-2xl border-2 cursor-pointer transition-all hover:scale-[1.01] hover:shadow-lg flex gap-4 p-4 ${
                    isActive 
                      ? 'border-amber-400 bg-white shadow-md ring-4 ring-amber-400/10' 
                      : 'border-amber-100 bg-white/60'
                  }`}
                  id={`book-card-${book.id}`}
                >
                  {/* Decorative book jacket */}
                  <div className={`w-28 h-36 rounded-xl bg-gradient-to-br ${book.coverGradient} flex-shrink-0 flex flex-col justify-between p-3 text-white shadow`}>
                    <p className="text-[10px] font-mono tracking-widest opacity-80 uppercase">MASTERPIECE</p>
                    <div className="my-auto">
                      <h3 className="text-base font-bold leading-tight tracking-wide">{book.title}</h3>
                      <p className="text-[10px] opacity-90 mt-1">署：{book.author}</p>
                    </div>
                    <div className="flex items-center justify-between text-[10px] mt-2 opacity-75">
                      <span>已读章节</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* Book Summary Info block */}
                  <div className="flex flex-col justify-between py-1 select-none">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="text-xs font-bold text-amber-800 bg-amber-100/75 px-2 py-0.5 rounded">
                          名著经典
                        </span>
                        <span className="text-xs text-amber-600 font-medium">
                          作者: {book.author}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed font-normal line-clamp-3">
                        {book.intro}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-dashed border-gray-100">
                      <p className="text-[11px] font-medium text-amber-900/60 flex items-center">
                        内置生词 {book.vocabularies.length} | 写作手法 {book.writingStyles.length}
                      </p>
                      {isActive && (
                        <span className="text-xs text-amber-600 font-bold flex items-center animate-pulse gap-0.5">
                          正在探讨 <ChevronRight className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress background indicator */}
                  {isActive && (
                    <div className="absolute top-0 right-0 w-8 h-8 bg-amber-400 text-amber-950 flex items-center justify-center rounded-bl-xl font-bold text-xs shadow-sm">
                      ★
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ROW 2: MAIN DOUBLE COLUMN WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="workspace-grid">
          
          {/* COLUMN A: LEFT - INTERACTIVE CHAT ENVIRONMENT (7 CELLS / 12) */}
          <div className="lg:col-span-7 flex flex-col bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden" id="left-chat-workspace">
            
            {/* SUB-MODE CARDS SWITCHER HEADER */}
            <div className="bg-[#FAF9F5] border-b border-amber-100 p-3" id="submode-switcher-container">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  当前互动模式
                </span>
                <span className="text-[11px] font-medium bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  当前年级设定：{level === 'junior' ? '低年级' : level === 'middle' ? '中年级' : '高年级'}
                </span>
              </div>
              
              <div className="flex gap-1.5 overflow-x-auto pb-1" id="submode-tabs">
                <button 
                  onClick={() => setChatMode('chat')}
                  className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    chatMode === 'chat' 
                      ? 'bg-amber-500 text-white shadow-sm shadow-amber-200' 
                      : 'bg-white text-gray-700 hover:bg-amber-50/50 border border-amber-100/80'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  苏格拉底聊书
                </button>

                <button 
                  onClick={() => setChatMode('roleplay')}
                  className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    chatMode === 'roleplay' 
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200' 
                      : 'bg-white text-gray-700 hover:bg-amber-50/50 border border-amber-100/80'
                  }`}
                >
                  <UserSquare2 className="w-3.5 h-3.5" />
                  角色扮演
                </button>

                <button 
                  onClick={() => setChatMode('story')}
                  className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    chatMode === 'story' 
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-200' 
                      : 'bg-white text-gray-700 hover:bg-amber-50/50 border border-amber-100/80'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  脑洞续写/改写
                </button>

                <button 
                  onClick={() => setChatMode('debate')}
                  className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    chatMode === 'debate' 
                      ? 'bg-rose-600 text-white shadow-sm shadow-rose-200' 
                      : 'bg-white text-gray-700 hover:bg-amber-50/50 border border-amber-100/80'
                  }`}
                >
                  <Sword className="w-3.5 h-3.5" />
                  智趣辩论赛
                </button>
              </div>
            </div>

            {/* EXTENSION OPTIONS FOR NON-STANDARD MODES */}
            {chatMode === 'roleplay' && (
              <div className="bg-indigo-50/70 py-2.5 px-4 border-b border-indigo-100 flex items-center gap-3">
                <span className="text-[11px] font-bold text-indigo-900 flex-shrink-0">选择名著角色:</span>
                <div className="flex gap-2 overflow-x-auto">
                  {selectedBook.roleplayCharacters.map((char, index) => (
                    <button
                      key={char.id}
                      onClick={() => {
                        setActiveCharacterIndex(index);
                        // Push greeting as a buddy text directly
                        const greetingMessage: ChatMessage = {
                          id: `r-greet-${Date.now()}`,
                          sender: 'character',
                          text: char.greeting,
                          timestamp: new Date().toLocaleTimeString(),
                          thinking: `孩子切换扮演角色到 [${char.roleName}]。抛出专属欢迎开场白引导对话。`
                        };
                        setChatsByBook(prev => ({
                          ...prev,
                          [selectedBook.id]: [...activeChats, greetingMessage]
                        }));
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        activeCharacterIndex === index 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-white text-indigo-950 border border-indigo-200 hover:bg-indigo-100'
                      }`}
                    >
                      <span>{char.avatar}</span>
                      <span>{char.roleName}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatMode === 'story' && (
              <div className="bg-emerald-50/60 py-2.5 px-4 border-b border-emerald-100 flex flex-col md:flex-row md:items-center gap-2">
                <span className="text-[11px] font-bold text-emerald-950 flex-shrink-0">创意改写方向:</span>
                <div className="flex gap-1.5 flex-wrap">
                  {selectedBook.customForks.map((fork, index) => (
                    <button
                      key={fork.id}
                      onClick={() => {
                        setActiveStoryForkIndex(index);
                        const greetingMessage: ChatMessage = {
                          id: `f-greet-${Date.now()}`,
                          sender: 'buddy',
                          text: `我们马上开启这届脑动！【设定：${fork.scenario}】。哇，这个脑洞太大了，如果你也是作者，接下来你觉得事情会怎样发生呢？快开启你的奇思妙想，写句故事或者说说你的看法！`,
                          timestamp: new Date().toLocaleTimeString(),
                          thinking: '孩子发起了新故事分支。通过设身处地追问其下步举措开拓思路。'
                        };
                        setChatsByBook(prev => ({
                          ...prev,
                          [selectedBook.id]: [...activeChats, greetingMessage]
                        }));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        activeStoryForkIndex === index 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-white text-emerald-900 border border-emerald-100 hover:bg-emerald-50'
                      }`}
                    >
                      {fork.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatMode === 'debate' && (
              <div className="bg-rose-50/60 py-2.5 px-4 border-b border-rose-100 flex flex-col md:flex-row md:items-center gap-2">
                <span className="text-[11px] font-bold text-rose-950 flex-shrink-0">对辩争议性话题:</span>
                <div className="flex gap-1.5 flex-wrap">
                  {selectedBook.debateTopics.map((topic, index) => (
                    <button
                      key={topic.id}
                      onClick={() => {
                        setActiveDebateIndex(index);
                        const greetingMessage: ChatMessage = {
                          id: `d-greet-${Date.now()}`,
                          sender: 'buddy',
                          text: `咚咚锵！极简辩论擂台赛开启啦。咱们今天的辩题是：【${topic.topic}】。${topic.background}\n你现在支持哪一边的看法呢？随时向我开火，我是你的辩论对手哦。`,
                          timestamp: new Date().toLocaleTimeString(),
                          thinking: '开始辩论！教师角色扮演反对者，提供和煦理性的反方立场进行思辨质问。'
                        };
                        setChatsByBook(prev => ({
                          ...prev,
                          [selectedBook.id]: [...activeChats, greetingMessage]
                        }));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        activeDebateIndex === index 
                          ? 'bg-rose-600 text-white' 
                          : 'bg-white text-rose-900 border border-rose-100 hover:bg-rose-50'
                      }`}
                    >
                      议题：{topic.topic.slice(0, 16)}...
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CONVERSATION AREA */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[460px] min-h-[380px]" id="chat-messages-container">
              {activeChats.map((msg) => {
                const isUser = msg.sender === 'user';
                const isCharacter = msg.sender === 'character';
                
                let avatarSymbol = '🤖';
                let senderName = '阅读伙伴';
                let bubbleColor = 'bg-amber-50 text-amber-950 border border-amber-100';

                if (isUser) {
                  avatarSymbol = '🎒';
                  senderName = '我';
                  bubbleColor = 'bg-gradient-to-r from-amber-400 to-amber-500 text-white border-0';
                } else if (isCharacter) {
                  const char = selectedBook.roleplayCharacters[activeCharacterIndex];
                  avatarSymbol = char ? char.avatar : '🎭';
                  senderName = char ? char.roleName : '名著人物';
                  bubbleColor = 'bg-indigo-50/80 text-indigo-950 border border-indigo-100';
                } else {
                  // Standard reading buddy with beautiful aesthetic
                  avatarSymbol = '🦉';
                  senderName = '智慧搭子';
                }

                return (
                  <div 
                    key={msg.id} 
                    className={`flex gap-3 max-w-[90%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                    id={`message-row-${msg.id}`}
                  >
                    {/* Avatar Icon */}
                    <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-base shadow-sm ${
                      isUser ? 'bg-amber-200' : isCharacter ? 'bg-indigo-200' : 'bg-amber-200'
                    }`}>
                      {avatarSymbol}
                    </div>

                    {/* Chat Bubble Column */}
                    <div className="flex flex-col">
                      <div className={`flex items-center gap-1.5 mb-1 ${isUser ? 'justify-end' : ''}`}>
                        <span className="text-[10px] font-bold text-gray-500">{senderName}</span>
                        <span className="text-[8px] text-gray-400">{msg.timestamp}</span>
                      </div>
                      
                      {/* Text block */}
                      <div className={`rounded-2xl p-3.5 text-xs font-normal leading-relaxed shadow-sm ${bubbleColor}`}>
                        <p className="whitespace-pre-line">{msg.text}</p>
                      </div>

                      {/* EXTRA PEDAGOGIC THINKING ACCORDION FOR MASTER CONSPIRACY DECK */}
                      {!isUser && msg.thinking && (
                        <div className="mt-1.5 self-start" id={`thinking-accord-${msg.id}`}>
                          <button 
                            onClick={() => {
                              setShowThinkingMap(prev => ({
                                ...prev,
                                [msg.id]: !prev[msg.id]
                              }));
                            }}
                            className="bg-sky-50 text-sky-800 text-[10px] font-bold px-2 py-0.5 rounded-md hover:bg-sky-100 transition-all flex items-center gap-1"
                          >
                            <Lightbulb className="w-3 h-3 text-sky-600 animate-pulse" />
                            <span>{showThinkingMap[msg.id] ? '收起伙伴提问思维迹象' : '🔍 点读搭子的启发心路（苏格拉底思路）'}</span>
                          </button>
                          
                          {showThinkingMap[msg.id] && (
                            <div className="mt-1.5 bg-[#F4FDF9] text-emerald-950 text-[11px] p-2.5 rounded-xl border border-emerald-100 leading-relaxed max-w-md shadow-inner animate-fade-in">
                              <span className="font-bold text-emerald-800 block mb-0.5">🧠 导师心迹 (Pedagogical Strategy)：</span>
                              <span>{msg.thinking}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex gap-2 items-center text-gray-500 text-xs py-2 bg-amber-50/30 px-3 rounded-xl max-w-xs border border-dashed border-amber-200 animate-pulse">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  <span>搭子正在冥思苦想（Socratic processing）...</span>
                </div>
              )}

              <div ref={endOfChatRef} />
            </div>

            {/* UNBLOCK/SPARK QUICK ACTIONS FLOATER */}
            <div className="bg-[#FAF9F5] border-t border-amber-100 py-2 px-4 flex items-center justify-between gap-2" id="chat-quick-assister">
              <span className="text-[10px] text-amber-800 font-bold flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                聊天不知该说什么？
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleSparkQuestion}
                  className="bg-white hover:bg-amber-100 text-amber-950 border border-amber-200 text-[10px] font-bold px-3 py-1 rounded-full transition-all active:scale-95 flex items-center gap-1"
                >
                  <Lightbulb className="w-3 h-3 text-amber-600" />
                  让搭子先问我
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('我觉得作者写这个情节真是神来之笔！为什么这么安排呢？')}
                  className="bg-white hover:bg-amber-100 text-amber-950 border border-amber-200 text-[10px] font-bold px-3 py-1 rounded-full transition-all active:scale-95"
                >
                  觉得情节奇妙
                </button>
              </div>
            </div>

            {/* INPUT CONTROLS ROW */}
            <div className="bg-white border-t border-amber-100 p-4 flex gap-2 items-center" id="input-controls-row">
              <textarea
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isSending}
                placeholder="跟搭子聊聊名著想法、回复它的提问吧，或者进行改写和辩论..."
                className="flex-1 bg-[#FAF9F5] focus:bg-white rounded-2xl border border-amber-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 p-3 text-xs outline-none transition-all resize-none max-h-24 h-12"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputVal.trim() || isSending}
                className="bg-gradient-to-tr from-amber-500 to-amber-600 disabled:opacity-50 text-white w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-300 flex-shrink-0 transition-all hover:scale-105 active:scale-95"
              >
                <Send className="w-4.5 h-4.5 mr-0.5" />
              </button>
            </div>

          </div>

          {/* COLUMN B: RIGHT - MULTI-TAB STUDY ENCYCLOPEDIA (5 CELLS / 12) */}
          <div className="lg:col-span-5 flex flex-col bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden" id="right-encyclopedia">
            
            {/* TABS HEADER BAR */}
            <div className="grid grid-cols-3 border-b border-amber-100 bg-[#FAF9F5]" id="encyclopedia-tabs-row">
              <button
                onClick={() => setNavTab('guide')}
                className={`py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-all border-b-2 ${
                  navTab === 'guide' 
                    ? 'border-amber-500 text-amber-950 bg-white' 
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                导读秘籍
              </button>

              <button
                onClick={() => setNavTab('portfolio')}
                className={`py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-all border-b-2 ${
                  navTab === 'portfolio' 
                    ? 'border-amber-500 text-amber-950 bg-white' 
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <Notebook className="w-4 h-4" />
                读书成果
              </button>

              <button
                onClick={() => {
                  setNavTab('growth');
                  setUnreadFeedbackCount(0);
                }}
                className={`py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-all border-b-2 relative cursor-pointer ${
                  navTab === 'growth' 
                    ? 'border-amber-500 text-amber-950 bg-white' 
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <TrendingUp className="w-4 h-4 text-amber-600" />
                <span>成长足迹</span>
                {unreadFeedbackCount > 0 && (
                  <span className="absolute top-1.5 right-1 bg-rose-500 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded-full animate-bounce">
                    {unreadFeedbackCount}
                  </span>
                )}
              </button>
            </div>

            {/* TAB CONTENTS PANEL */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5 h-[580px]" id="encyclopedia-tab-contents">
              
              {/* TAB 1: 导读秘籍 (GUIDE SCROLLS) */}
              {navTab === 'guide' && (
                <div className="space-y-5 animate-fade-in">
                  
                  {/* Background Info scroll */}
                  <div className="bg-amber-50/50 rounded-2xl border border-amber-100/70 p-4">
                    <h4 className="text-xs font-bold text-amber-900 border-b border-amber-200/50 pb-1.5 mb-2 flex items-center gap-1">
                      <BookmarkCheck className="w-4 h-4 text-amber-600 animate-spin-slow" />
                      <span>背景天眼 (名著大讲堂)</span>
                    </h4>
                    <p className="text-xs text-amber-950 leading-relaxed font-normal">
                      {selectedBook.backgroundInfo}
                    </p>
                  </div>

                  {/* Vocabulary Quest tags bubble list */}
                  <div>
                    <h4 className="text-xs font-bold text-[#333] mb-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-sky-800">
                        <BookOpen className="w-4 h-4 text-sky-500" />
                        <span>词海识珠 (点击查看字词注音)</span>
                      </span>
                      <span className="text-[10px] font-medium text-gray-400">词汇库</span>
                    </h4>
                    
                    <div className="flex flex-wrap gap-2">
                      {selectedBook.vocabularies.map((vocab) => (
                        <button
                          key={vocab.id}
                          onClick={() => {
                            setSelectedVocab(selectedVocab?.id === vocab.id ? null : vocab);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${
                            selectedVocab?.id === vocab.id 
                              ? 'bg-sky-500 text-white shadow-md shadow-sky-100' 
                              : 'bg-indigo-50/50 text-indigo-950 border border-indigo-100/50 hover:bg-indigo-50'
                          }`}
                        >
                          <span>{vocab.word}</span>
                          <span className="text-[9px] opacity-75">[{vocab.pinyin.split(' ')[0]}]</span>
                        </button>
                      ))}
                    </div>

                    {/* Vocab popup layout drawer */}
                    {selectedVocab && (
                      <div className="mt-3 bg-sky-50/80 border border-sky-100 p-3.5 rounded-2xl animate-slide-up shadow-inner relative">
                        <button 
                          onClick={() => setSelectedVocab(null)}
                          className="absolute top-2 right-2.5 text-xs text-sky-800 hover:font-bold"
                        >
                          ✕
                        </button>
                        <h5 className="text-sm font-bold text-sky-950 flex items-center gap-1.5">
                          <span>{selectedVocab.word}</span>
                          <span className="text-xs font-mono font-medium text-sky-700">({selectedVocab.pinyin})</span>
                        </h5>
                        <p className="text-xs text-sky-900 mt-1.5">
                          <b className="font-bold">词意：</b>{selectedVocab.definition}
                        </p>
                        <p className="text-xs text-sky-800/90 mt-1 italic">
                          <b className="font-bold">例句：</b>“{selectedVocab.example}”
                        </p>
                        <div className="flex justify-end gap-2 mt-3 pt-2.5 border-t border-sky-200/40">
                          <button
                            type="button"
                            onClick={() => {
                              handleClipToNotebook(`${selectedVocab.word} (${selectedVocab.pinyin})：${selectedVocab.definition}。例句：${selectedVocab.example}`, `《${selectedBook.title}》词海解密`, '好词');
                              setSelectedVocab(null);
                            }}
                            className="bg-white hover:bg-sky-100 text-sky-900 text-[10px] font-bold px-3 py-1 rounded-lg border border-sky-200 transition-all shadow-sm flex items-center gap-1"
                          >
                            📥 收集进好词素材本
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Sentence Mimics & Imitation Cards */}
                  <div>
                    <h4 className="text-xs font-bold text-[#333] mb-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-emerald-800">
                        <GraduationCap className="w-4 h-4 text-emerald-600" />
                        <span>佳句仿写 (输出倒逼输入)</span>
                      </span>
                      <span className="text-[10px] font-medium text-gray-400">技巧库</span>
                    </h4>

                    <div className="space-y-3">
                      {selectedBook.writingStyles.map((style) => (
                        <div 
                          key={style.id}
                          className="bg-emerald-50/20 border border-emerald-100 p-3.5 rounded-2xl transition-all hover:bg-white hover:shadow-md"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-900 bg-emerald-100/50 px-2.5 py-0.5 rounded-lg">
                              {style.technique}
                            </span>
                            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                              推荐段落
                            </span>
                          </div>
                          
                          <p className="text-xs text-emerald-950 font-normal mt-2 p-2 bg-emerald-50/40 rounded-xl border border-dashed border-emerald-100 italic">
                            “{style.sample}”
                          </p>

                          <p className="text-[11px] text-gray-600 my-2 leading-relaxed">
                            <b className="font-semibold text-gray-700">写作解密：</b>{style.explanation}
                          </p>

                          {/* Quick expand task form */}
                          {activeWritingForm === style.id ? (
                            <div className="mt-3 pt-3 border-t border-emerald-100 space-y-2">
                              <p className="text-xs text-amber-900 bg-amber-50 rounded p-2 border border-amber-100 font-medium">
                                ✍️ <b>仿写题目</b>: {style.imitationPrompt}
                              </p>
                              
                              <textarea
                                value={imitationInputs[style.id] || ''}
                                onChange={(e) => {
                                  const textVal = e.target.value;
                                  setImitationInputs(prev => ({ ...prev, [style.id]: textVal }));
                                }}
                                placeholder="输入你的仿写大作，让特级教师AI帮你打分批阅..."
                                className="w-full text-xs font-normal border border-emerald-200 focus:border-emerald-500 rounded-xl outline-none p-2.5 h-16 bg-white resize-none"
                              />

                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => setActiveWritingForm(null)}
                                  className="text-gray-500 hover:text-gray-800 text-[10px] px-2.5 py-1"
                                >
                                  取消
                                </button>
                                
                                <button
                                  onClick={() => handleSubmitImitation(style)}
                                  disabled={!(imitationInputs[style.id] || '').trim() || evaluatingImitationId !== null}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all active:scale-95 shadow flex items-center gap-1 disabled:opacity-50"
                                >
                                  {evaluatingImitationId === style.id ? (
                                    <>
                                      <RefreshCw className="w-3 h-3 animate-spin" />
                                      正在评阅打分...
                                    </>
                                  ) : (
                                    '提交特级教师评阅 (+15分)'
                                  )}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-2.5 flex justify-end">
                              <button
                                onClick={() => setActiveWritingForm(style.id)}
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-bold text-xs px-3.5 py-1 rounded-xl transition-all active:scale-95 border border-emerald-200"
                              >
                                我也来仿写一个字句
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Comparative Reading topics selection */}
                  <div className="bg-gradient-to-tr from-indigo-50 to-sky-50 rounded-2xl p-4 border border-indigo-100">
                    <h4 className="text-xs font-bold text-indigo-950 flex items-center gap-1.5 mb-2">
                       <Award className="w-4 h-4 text-indigo-600" />
                       <span>跨界比一比 (高阶主题对比探讨)</span>
                    </h4>
                    <p className="text-[10px] font-bold text-indigo-700 mb-1.5">
                      同题材比对：与 {selectedBook.comparison.targetBook} 的跨国探究
                    </p>
                    <p className="text-xs text-indigo-950/90 leading-relaxed font-normal bg-white/70 p-2 rounded-xl mb-3 border border-indigo-100/50">
                      {selectedBook.comparison.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {selectedBook.comparison.comparisonPoints.map((point, i) => (
                        <div 
                          key={i}
                          onClick={() => {
                            const chatPrompt = `我想讨论你推荐的这一个跨界对比议题：“${point}”。在《${selectedBook.title}》和 ${selectedBook.comparison.targetBook} 中各自反映了什么？`;
                            setChatMode('chat');
                            handleSendMessage(chatPrompt);
                          }}
                          className="text-xs font-normal text-indigo-900 hover:text-indigo-950 p-2 rounded-xl cursor-pointer bg-white transition-all hover:shadow-sm border border-indigo-150 border-transparent hover:border-indigo-200 flex gap-1.5 items-start"
                        >
                          <span className="w-4 h-4 rounded bg-indigo-200 text-indigo-950 flex items-center justify-center font-bold text-[9px] flex-shrink-0 mt-0.5">{i+1}</span>
                          <span className="flex-1 leading-relaxed">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* MIND MAP / CHARACTER COGNITION GRAPH */}
                  <div className="bg-[#FAF9F5]/40 rounded-2xl border border-amber-100 p-4">
                    <h4 className="text-xs font-bold text-[#333] mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-amber-900">
                        <Share2 className="w-4 h-4 text-amber-600" />
                        <span>动态人物关联与冲突导图 (AI绘制)</span>
                      </span>
                    </h4>
                    
                    <div className="bg-white rounded-xl border border-gray-100 p-3 space-y-4 shadow-inner" id="mindmap-canvas-container">
                      {/* Character Cards node row */}
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 block mb-2">👥 核心关系网络 Node</p>
                        <div className="grid grid-cols-2 gap-2">
                          {(bookMindMaps[selectedBook.id]?.relationships || []).map((node) => (
                            <div 
                              key={node.id} 
                              onClick={() => {
                                handleSendMessage(`师父/大圣，能不能给我深入讲讲 ${node.name} 这个人在《${selectedBook.title}》经典里到底扮演了什么样的角色性质？我想多探讨探讨他！`);
                              }}
                              className="bg-amber-50/50 hover:bg-amber-100/60 transition-all p-2 rounded-lg border border-amber-100 flex flex-col justify-between cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="text-xs font-bold text-amber-900">{node.name}</span>
                                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1 rounded">{node.role}</span>
                              </div>
                              <p className="text-[10px] text-gray-500 leading-normal">{node.relation}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Conflict log card blocks */}
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 block mb-2">⚡ 剧情核心矛盾冲突 Conflict</p>
                        <div className="space-y-1.5">
                          {(bookMindMaps[selectedBook.id]?.conflicts || []).map((conflict) => (
                            <div key={conflict.id} className="bg-rose-50/30 p-2.5 rounded-lg border border-rose-100">
                              <h5 className="text-[11px] font-bold text-rose-950 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                                <span>{conflict.title}</span>
                              </h5>
                              <p className="text-[10px] text-gray-600 leading-relaxed mt-0.5">{conflict.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Spark topics tags list */}
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 block mb-1.5">🎯 探究核心思想主题 Themes</p>
                        <div className="flex flex-wrap gap-1.5">
                          {(bookMindMaps[selectedBook.id]?.themes || []).map((theme, idx) => (
                            <span key={idx} className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                              #{theme}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: 我的成果 (OUTPUT PORTFOLIO) */}
              {navTab === 'portfolio' && (
                <div className="space-y-5 animate-fade-in">
                  
                  {/* COMPREHENSIVE READING HANDOUT/NOTEBOOK GENERATOR PORTLET */}
                  <div className="bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 rounded-2xl p-4 text-white shadow-md shadow-amber-200">
                    <h4 className="text-sm font-bold flex items-center gap-1.5 mb-1">
                      <FileText className="w-5 h-5" />
                      <span>读书笔记制作中心 (输出即最美的成长)</span>
                    </h4>
                    <p className="text-[11px] opacity-90 leading-relaxed mb-3.5">
                      老师会提取你和“阅读搭子”历次精彩的思辨性对话、你写的仿写佳句、你斩获的高端素材，自动整理生成一份真正的、绝不枯燥老套的【专属电子读书笔记手抄报】！
                    </p>

                    <button
                      onClick={handleGenerateReadingNote}
                      disabled={isGeneratingNote}
                      className="w-full bg-white hover:bg-amber-50 text-amber-950 font-bold rounded-xl py-2.5 text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-orange-900/10"
                    >
                      {isGeneratingNote ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          星际笔墨合成中...
                        </>
                      ) : (
                        '✨ 自动编译生成：专属成长读书笔记手抄报'
                      )}
                    </button>

                    {generatedNote && (
                      <div className="mt-4 bg-white text-gray-800 p-4 rounded-xl shadow-lg border border-amber-300 animate-slide-up">
                        <div className="flex items-center justify-between border-b pb-2 mb-3">
                          <h5 className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-amber-500" />
                            <span>{generatedNote.title}</span>
                          </h5>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(`${generatedNote.title}\n\n${generatedNote.content}`);
                              alert('📋 读书笔记已复制到剪切板！你可以发送给家长或贴入你常备的个人电子文档里。');
                            }}
                            className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-[10px] px-2.5 py-1 rounded"
                          >
                            复制/分享笔记
                          </button>
                        </div>
                        
                        {/* Render markdown style nicely */}
                        <div className="text-xs leading-relaxed space-y-2 max-h-72 overflow-y-auto pr-1">
                          <div className="whitespace-pre-line text-xs font-normal text-gray-700 bg-amber-50/50 p-3 rounded-lg border border-dashed border-amber-200">
                            {generatedNote.content}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* MY MATERIAL SCRAPBOX PANEL */}
                  <div>
                    <h4 className="text-xs font-bold text-[#333] mb-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-indigo-900">
                        <Notebook className="w-4 h-4 text-indigo-505" />
                        <span>我的阅读素材库 (写作文的藏宝盆)</span>
                      </span>
                      <span className="text-[10px] font-bold text-gray-500">已集 {stats.notebookMaterials.length} 条</span>
                    </h4>

                    {stats.notebookMaterials.length === 0 ? (
                      <div className="text-center py-6 bg-gray-50 rounded-2xl border border-dashed text-xs text-gray-400">
                        目前素材本空空。点击“导读秘籍”里的词汇卡或在聊天中，可以把字句“扣入素材本”哦！
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                        {stats.notebookMaterials.map((material) => (
                          <div 
                            key={material.id}
                            className="bg-white border border-gray-150 p-3 rounded-xl hover:shadow-sm relative transition-all"
                          >
                            <button
                              onClick={() => {
                                setStats(prev => ({
                                  ...prev,
                                  notebookMaterials: prev.notebookMaterials.filter(m => m.id !== material.id)
                                }));
                              }}
                              className="absolute top-2.5 right-2.5 text-gray-400 hover:text-red-500 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            <div className="flex items-center gap-2 mb-1.5">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getCategoryColor(material.category)}`}>
                                {material.category}
                              </span>
                              <span className="text-[9px] text-[#888] font-medium font-sans">
                                书目：《{material.bookTitle}》
                              </span>
                            </div>

                            <p className="text-xs text-gray-700 leading-relaxed font-normal pr-5">
                              {material.content}
                            </p>

                            <p className="text-[9px] text-[#aaa] mt-1.5 flex justify-between items-center pr-3">
                              <span>出处：{material.source}</span>
                              <span>入账时间：{material.date}</span>
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* IMITATIONS HISTORIC PERFORMANCE CARD LIST */}
                  <div>
                    <h4 className="text-xs font-bold text-[#333] mb-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-emerald-900">
                        <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                        <span>我的仿写大作合集 (仿写本)</span>
                      </span>
                      <span className="text-[10px] font-bold text-gray-500">共斩获 {stats.imitationWorks.length} 篇</span>
                    </h4>

                    {stats.imitationWorks.length === 0 ? (
                      <div className="text-center py-6 bg-gray-50 rounded-2xl border border-dashed text-xs text-gray-400">
                        仿写本还没有作品，快去“导读秘籍”的写作技巧里，小试锋芒吧！
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {stats.imitationWorks.map((work) => (
                          <div 
                            key={work.id}
                            className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm"
                          >
                            <div className="flex items-center justify-between border-b border-dashed border-emerald-100 pb-2 mb-2.5">
                              <div>
                                <h5 className="text-xs font-bold text-emerald-950 bg-emerald-50 px-2 py-0.5 rounded">
                                  {work.technique}
                                </h5>
                                <p className="text-[10px] text-gray-400 mt-0.5 font-sans">
                                  书目：《{work.bookTitle}》 | 提交于 {work.date}
                                </p>
                              </div>
                              
                              <div className="text-right">
                                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">特级教师评定</p>
                                <p className="text-rose-500 font-black text-xl leading-none">{work.score}<span className="text-xs font-normal">分</span></p>
                              </div>
                            </div>

                            <div className="space-y-1.5 mb-3">
                              <p className="text-[10px] text-gray-400">📝 题目要求: {work.prompt}</p>
                              <p className="text-xs font-bold text-emerald-950 bg-[#F4FDF9]/50 p-2 rounded-lg border border-dashed border-emerald-200">
                                我的作：{work.copycatText}
                              </p>
                            </div>

                            {/* Evaluation block accordion */}
                            <div className="bg-emerald-50/30 p-3 rounded-xl border border-dashed border-emerald-100 text-xs">
                              <div className="font-bold text-emerald-800 flex items-center gap-1.5 mb-1">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>名师悄悄话及评点：</span>
                              </div>
                              <p className="whitespace-pre-line text-[11px] text-emerald-950/90 leading-relaxed font-normal p-1">
                                {work.evaluation}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* TAB 3: 成长足迹 & PARENTS VIEW */}
              {navTab === 'growth' && (
                <div className="space-y-5 animate-fade-in">
                  
                  {/* GAMIFIED BADGES SHELF CONTAINER */}
                  <div>
                    <h4 className="text-xs font-bold text-[#333] mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-amber-900">
                        <Award className="w-4.5 h-4.5 text-amber-500 animate-spin-slow" />
                        <span>名誉勋章成就簿 (Gamified Shelf)</span>
                      </span>
                    </h4>

                    <div className="grid grid-cols-4 gap-2">
                      {stats.badges.map((badge) => (
                        <div 
                          key={badge.id}
                          className={`flex flex-col items-center justify-center py-2 px-1.5 rounded-xl border text-center transition-all ${
                            badge.unlocked 
                              ? 'bg-gradient-to-tr from-amber-50/50 to-amber-100/30 border-amber-200 shadow-sm' 
                              : 'bg-gray-100 border-gray-200 opacity-40'
                          }`}
                        >
                          <span className="text-2xl mb-1 filter drop-shadow-sm">{badge.iconName}</span>
                          <span className="text-[9px] font-bold text-amber-950 line-clamp-1">{badge.title}</span>
                          <span className="text-[7px] text-[#888] scale-90 leading-none mt-1 line-clamp-1">
                            {badge.unlocked ? '✅ 已解锁' : '锁中'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* WEEKLY METRICS & SVG SPIDER/RADAR RADAR CHART */}
                  <div className="bg-white rounded-2xl border border-gray-150 p-4">
                    <h4 className="text-xs font-bold text-gray-800 mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-sky-850">
                        <TrendingUp className="w-4 h-4 text-sky-505" />
                        <span>本周多维素养雷达图 (Aesthetic Web Map)</span>
                      </span>
                      <span className="text-[10px] text-amber-600 font-bold">各项上限 100 分</span>
                    </h4>

                    <div className="flex flex-col md:flex-row items-center gap-4 py-2">
                      {/* Responsive custom-built beautiful SVG spider chart */}
                      <div className="w-36 h-36 flex-shrink-0 relative">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          {/* Radial Background Lines */}
                          <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f1f1" strokeWidth="0.5" />
                          <circle cx="50" cy="50" r="30" fill="none" stroke="#f1f1f1" strokeWidth="0.5" />
                          <circle cx="50" cy="50" r="20" fill="none" stroke="#f1f1f1" strokeWidth="0.5" />
                          <circle cx="50" cy="50" r="10" fill="none" stroke="#f1f1f1" strokeWidth="0.5" />
                          
                          {/* Axis lines */}
                          <line x1="10" y1="50" x2="90" y2="50" stroke="#eaeaea" strokeWidth="0.5" />
                          <line x1="50" y1="10" x2="50" y2="90" stroke="#eaeaea" strokeWidth="0.5" />

                          {/* Data points math plotting to SVG path:
                              Order:
                              - Top: Critical Thinking (思辨深度) = 50, 50 - r
                              - Right: Curiosity (好奇心) = 50 + r, 50
                              - Bottom: Literary (表达能力) = 50, 50 + r
                              - Left: Vocabulary (词汇爆发) = 50 - r, 50
                          */}
                          {(() => {
                            const scores = parentReport?.metrics || {
                              criticalThinkingScore: 82,
                              vocabularyScore: 80,
                              literaryExpressionScore: 78,
                              curiosityScore: 90
                            };

                            const ct_r = (scores.criticalThinkingScore / 100) * 40;
                            const cur_r = (scores.curiosityScore / 100) * 40;
                            const lit_r = (scores.literaryExpressionScore / 100) * 40;
                            const voc_r = (scores.vocabularyScore / 100) * 40;

                            const p_ct = `${50}, ${50 - ct_r}`;
                            const p_cur = `${50 + cur_r}, ${50}`;
                            const p_lit = `${50}, ${50 + lit_r}`;
                            const p_voc = `${50 - voc_r}, ${50}`;

                            return (
                              <>
                                <polygon 
                                  points={`${p_ct} ${p_cur} ${p_lit} ${p_voc}`} 
                                  fill="rgba(245, 158, 11, 0.2)" 
                                  stroke="#f59e0b" 
                                  strokeWidth="1.5" 
                                />
                                <circle cx="50" cy={50 - ct_r} r="2" fill="#ec4899" />
                                <circle cx={50 + cur_r} cy="50" r="2" fill="#3b82f6" />
                                <circle cx="50" cy={50 + lit_r} r="2" fill="#10b981" />
                                <circle cx={50 - voc_r} cy="50" r="2" fill="#6366f1" />
                              </>
                            );
                          })()}
                        </svg>
                        
                        {/* Dynamic absolute labeled pins */}
                        <span className="absolute top-0.5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-pink-600 uppercase">思辨</span>
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[8px] font-bold text-blue-600 uppercase">好奇心</span>
                        <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-emerald-600 uppercase">渲染</span>
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[8px] font-bold text-indigo-600 uppercase">词汇</span>
                      </div>

                      {/* Score description values block */}
                      <div className="flex-1 space-y-1.5 font-normal">
                        {(() => {
                          const scores = parentReport?.metrics || {
                            criticalThinkingScore: 82,
                            vocabularyScore: 80,
                            literaryExpressionScore: 78,
                            curiosityScore: 90
                          };
                          return (
                            <>
                              <p className="text-[11px] flex justify-between">
                                <span className="text-pink-600 font-semibold">• 哲学思辨深度:</span>
                                <b>{scores.criticalThinkingScore}分</b>
                              </p>
                              <p className="text-[11px] flex justify-between">
                                <span className="text-blue-600 font-semibold">• 好奇质询问解:</span>
                                <b>{scores.curiosityScore}分</b>
                              </p>
                              <p className="text-[11px] flex justify-between">
                                <span className="text-emerald-700 font-semibold">• 文学细节表达:</span>
                                <b>{scores.literaryExpressionScore}分</b>
                              </p>
                              <p className="text-[11px] flex justify-between">
                                <span className="text-indigo-600 font-semibold">• 生词拓展积累:</span>
                                <b>{scores.vocabularyScore}分</b>
                              </p>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* TEACHER CORRECTION LETTERS */}
                  <div className="bg-gradient-to-br from-emerald-50 to-[#EFFDF7] rounded-2xl border-2 border-emerald-150 p-4 mb-4 text-left">
                    <div className="flex items-center justify-between mb-3 border-b border-dashed border-emerald-200/50 pb-2">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-emerald-700 animate-pulse" />
                        <div>
                          <h4 className="text-xs font-bold text-emerald-950">特级名校班主任 · 督学回航寄语箱</h4>
                          <p className="text-[9px] text-emerald-600 font-medium font-sans">老师正在后方静静聆听指导你的经典共读之旅</p>
                        </div>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2 py-0.5 rounded-full font-sans">
                        实时直达
                      </span>
                    </div>

                    {teacherFeedbacks.length === 0 ? (
                      <div className="text-center py-4 text-[11px] text-[#065F46] font-medium font-sans">
                        📮 暂时还没有新的批阅。继续聊天和仿写，老师看到后会立即给你写小卡片哦！
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                        {teacherFeedbacks.slice().reverse().map((fb) => (
                          <div 
                            key={fb.id} 
                            className="bg-white/95 border border-emerald-100 p-3 rounded-xl relative shadow-sm"
                          >
                            <span className="absolute top-2.5 right-3 text-[9px] text-gray-400 font-sans">{fb.date}</span>
                            <h5 className="font-bold text-[#065F46] text-xs mb-1">
                              ✒️ {fb.from}
                            </h5>
                            <p className="text-[11px] leading-relaxed text-[#1F2937] whitespace-pre-wrap font-normal italic">
                              “{fb.text}”
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* WEEKLY PARENT DIALOG REVIEWS DECK */}
                  <div className="bg-indigo-50/45 rounded-2xl border border-indigo-100 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                          <User className="w-4 h-4 text-indigo-600" />
                          <span>家长专属：AI星河每周诊断评测</span>
                        </h4>
                        <p className="text-[9px] text-indigo-400 mt-0.5 font-sans">由名师专家AI结合孩子全本聊天、仿写日志合成</p>
                      </div>
                      
                      <button
                        onClick={handleGenerateParentReport}
                        disabled={isGeneratingReport}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-all animate-pulse"
                      >
                        {isGeneratingReport ? (
                          <>
                            <RefreshCw className="w-3" />
                            计算诊断中...
                          </>
                        ) : (
                          '更新诊断报告'
                        )}
                      </button>
                    </div>

                    {parentReport ? (
                      <div className="space-y-3 animate-slide-up">
                        <div className="bg-white/80 p-3 rounded-xl border border-indigo-100/60 leading-relaxed text-xs text-indigo-950">
                          <span className="font-bold text-indigo-900 block mb-1">👩‍🏫 专家总述（写给家长的悄悄话）：</span>
                          <p className="whitespace-pre-line text-[11px] leading-relaxed">
                            {parentReport.summary}
                          </p>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-indigo-900 block mb-1.5">🎯 核心素养闪光点：</span>
                          <div className="flex flex-col gap-1">
                            {parentReport.coreStrengths.map((str, idx) => (
                              <div key={idx} className="bg-white p-1.5 px-2.5 rounded-lg border border-gray-100 text-[10px] font-medium text-emerald-950 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                                <span>{str}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-indigo-900 block mb-1.5">📚 下一阶段深度名著拓展书目：</span>
                          <div className="flex flex-col gap-1.5">
                            {parentReport.recommendedBooks.map((bookDesc, idx) => (
                              <div key={idx} className="bg-indigo-100/30 p-2 rounded-lg border border-dashed border-indigo-200 text-[10px] text-indigo-950 leading-relaxed">
                                <b className="text-indigo-900 font-bold block mb-0.5">推荐经典 {idx+1}：</b>
                                {bookDesc}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 bg-white/40 border border-dashed border-indigo-200 rounded-xl text-xs text-indigo-900/60">
                        点击上方“更新诊断报告”按钮，AI导师将马上提炼孩子本周聊书记录，为您量身反馈孩子的多维特质和教育指引！
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>

          </div>

        </div>
          </>
        )}
      </main>

      {/* FOOTER BLOCK HIDING ALL MARGIN DECORATIVE TECH TELEMETRY LOGS */}
      <footer className="bg-white border-t border-amber-100 py-6 mt-12 text-center" id="footer-section">
        <p className="text-xs text-amber-900 font-normal">
          「阅读搭子」启发式经典童伴室 · 基于苏格拉底名著启发法
        </p>
        <p className="text-[10px] text-gray-400 mt-1">
          提示：为了最大化体验，老师建议孩子点击词语、勇于在右侧尝试“佳句仿写”哟！
        </p>
      </footer>
    </div>
  );
}
