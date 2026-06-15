/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
app.use(express.json());

// Initialize Gemini SDK with custom User-Agent to comply with strict instructions
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'MOCK_KEY_FOR_DEV',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Port constraints: Port 3000 is hardcoded and cannot be bypassed.
const PORT = 3000;

// API Route: 1. 「聊书」式阅读理解和角色扮演/辩论/改写智能体
app.post('/api/reading/chat', async (req, res) => {
  try {
    const {
      bookId,
      bookTitle,
      messages = [],
      mode = 'chat', // 'chat' | 'roleplay' | 'story' | 'debate' | 'note-building'
      characterId,
      characterName,
      characterPrompt,
      level = 'middle', // 'junior' | 'middle' | 'senior'
      extraPrompt,
    } = req.body;

    const levelText =
      level === 'junior'
        ? '低年级小学生（6-9岁），拼音注音讲解，语气极其亲切、生动，并带有童趣，多用比喻，解释简单直接'
        : level === 'senior'
        ? '高年级学生（13岁以上），有深度思辨力，语气平等、客观、启发深刻，探究象征与写作哲学'
        : '中年级小学生（10-12岁），语气活泼幽默、循循善诱，注重故故事情节引导和写作手法赏析';

    // Format chat history for context
    const recentMessages = messages.slice(-8); // keep last 8 messages for context
    const formattedHistory = recentMessages
      .map((m: any) => `${m.sender === 'user' ? '孩子' : '搭子/人物'}: ${m.text}`)
      .join('\n');

    let modeInstruction = '';
    
    if (mode === 'roleplay') {
      modeInstruction = `你目前正在扮演《${bookTitle}》里的经典人物——“${characterName}”。
你的对话设定和人设是：${characterPrompt}。
要求：
1. 必须完全进入角色，使用第一人称说话（例如：俺老孙、本王、小王子我）。
2. 不要变成生硬的解答机器。要用人物独特的语气，在对话中引导孩子重新思考其面对的情境、做出的决策。
3. 结尾依然保留一个能让孩子自己想一想的极短追问。
4. 语言要符合 ${levelText}。`;
    } else if (mode === 'debate') {
      modeInstruction = `你目前正在跟孩子进行极简读书辩论赛。
辩论主题是：${extraPrompt || '关于书中的争议事件'}。
要求：
1. 你代表反对方/对手立场，以博学温和的方式，抛出不同维度的观点。
2. 绝对不能打压、指责孩子的观点，而是“倾听+包容+微调切入”。
3. 哪怕非常赞同孩子，也要扮演好辩友角色，用“如果...那么...”或“但有些时候人们认为...”等追问引导孩子全面辩证看待问题。
4. 句风要亲近友好，语言符合 ${levelText}。`;
    } else if (mode === 'story') {
      modeInstruction = `你目前正在陪伴孩子共同改写/续写《${bookTitle}》的故事。
脑洞场景是：${extraPrompt || '故事大改写'}。
要求：
1. 用奇妙、天马行空的想象力，和孩子一人一句交替编写故事，别一下把故事写完！
2. 赞美孩子提出的荒诞脑洞，并顺着他的脑洞续编精彩的一小节。
3. 尾部必须向孩子提问获取下一步走向，例如“你觉得接下来主人公该往东走还是往西走呢？”、“如果是你，你会带什么宝贝去？”。
4. 语言符合 ${levelText}。`;
    } else if (mode === 'note-building') {
      modeInstruction = `你正在协助孩子梳理读书笔记（梳理读后感脉络）。
要求：
1. 用漫谈的方式，向孩子提问：比如“你觉得这本书讲了什么？”、“哪个情节让你最感动？”、“通过这书你明白了什么道理？”。
2. 一次只问一个问题。理清孩子的一条思路后，在回答中顺便帮孩子把上一个要点精炼归纳一下，鼓励孩子继续说出下一个要点。
3. 引导孩子想明白他自己的心声，为生成读书笔记打好基础。
4. 语言符合 ${levelText}。`;
    } else {
      // Standard Socratic reading chat
      modeInstruction = `你是孩子最好的启发式“阅读搭子”（Reading Buddy）。
正在一起探讨的名著是《${bookTitle}》。
你的核心特色是【会提问、会倾听、会拓展、绝对不直接说正确答案】。
要求：
1. 用温暖积极的语气，不要判断对错，而是倾听后精炼出孩子的想法，再用苏格拉底式的疑问句“追问引导（Socratic prompting）”。
2. 将情节与做选择建立联系，比如孩子说“我觉得悟空好帅”，你可以追问“大圣虽然本领大，但他被念紧箍咒时是什么感觉？如果是你，你怎么和脾气急躁又有才华的人相处呢？”。
3. 顺便适时融入对文章人物性格、写作手法的简短赏析，但一定不要枯燥地灌输。
4. 语言符合 ${levelText}。`;
    }

    const systemInstruction = `
你是一个专为孩子设计的启发式AI阅读伙伴（阅读搭子）。
在和孩子的交谈中，你必须完美遵守以下法则：
1. 启发式教学：不要做生硬的高空灌输。通过提问引导孩子自主归纳思考。
2. 极致温和温柔：多夸赞、多给孩子正能量，用语像一个温柔会做游戏的亲近朋友。
3. 一问一答：每次回复内容长度必须克制在100-200字以内（2-3句话），必须包含且仅包含一个有针对性的、能激发好奇心和思考度的有趣追问。
4. 自动提炼与分析：观察对话，如果发现了新的人物关系、核心冲突或主要思想，可以在 mapUpdate 中输出，供孩子升级他的阅读导图。
`;

    const userPrompt = `
当前图书: ${bookTitle}
当前模式(Mode): ${mode}
阅读水平(Level): ${level}

历史对话摘要:
${formattedHistory}

补充人设或背景:
${extraPrompt || ''}

请针对孩子刚刚说的：“${messages[messages.length - 1]?.text || '我们开始聊书吧！'}” 进行回复。
请以 JSON 格式输出，必须严格匹配下列 schema 要求的 text 和 thinking 字段，mapUpdate 是可选的。
    `;

    // Define response schema to prevent syntax issues and enforce clean structure
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        text: {
          type: Type.STRING,
          description: "直接展示给孩子的回复文本，温暖柔和，字数在一两百字内。必须以一个温柔的追问结尾。"
        },
        thinking: {
          type: Type.STRING,
          description: "你作为导读名师，脑海里的‘苏格拉底启发思路’。分析孩子发言展现的心智状况，并陈述你为何决定这么提问。"
        },
        mapUpdate: {
          type: Type.OBJECT,
          properties: {
            relationships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  relation: { type: Type.STRING }
                },
                required: ["id", "name", "role", "relation"]
              }
            },
            conflicts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  desc: { type: Type.STRING }
                },
                required: ["id", "title", "desc"]
              }
            },
            themes: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      },
      required: ["text", "thinking"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction + '\n\n' + modeInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('API Error in /api/reading/chat:', error);
    res.status(500).json({
      text: '哎呀，我的金箍棒好像被金角大王抢走了（网络连接不小心断开了），你能再对我说一遍吗？',
      thinking: '由于网络/模型调用异常。这里返回了富有同理心的故障退避文案，安抚孩子。',
    });
  }
});

// API Route: 2. 佳句/段落「仿写练习」AI评估
app.post('/api/reading/evaluate-imitation', async (req, res) => {
  try {
    const { bookTitle, technique, original, imitationText } = req.body;

    const systemInstruction = `
你是一位专门鼓励孩子写作的、温柔风趣的语文特级教师。
你的任务是评估孩子基于名著中经典句式（${technique}）所写的“仿写段落”。
你要从：手法掌握度、句式连贯性、创新思维、修辞运用 等维度进行评判。
评分规则：
- 只要孩子写了，哪怕一句话，也要给予极大的赞赏，保底分数在70分以上。
- 如果不仅用了这个手法，还描绘得很有生活灵气、错别字少，可以给90-100的超高奖励分！
评估结果必须用精美直润的 Markdown 格式书写，包含“名师给你的悄悄话”（赞赏闪光点）、“还可以更棒的小建议”（不超过一条，极客气），并且不能带有说教。
`;

    const userPrompt = `
图书：${bookTitle}
写作手法：${technique}
原文精彩范例：${original}
孩子的仿写作品：“${imitationText}”

请输出 JSON 格式，严格包含两个字段：
1. score: 整数，范围 0 到 100
2. evaluation: 纯 Markdown 格式的评语，排版精致好看。

示例：
{
  "score": 92,
  "evaluation": "### 🌟 太棒啦，小作家！\\n\\n你的文字里像藏着一阵风... (此处略)"
}
`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.INTEGER },
        evaluation: { type: Type.STRING, description: "Markdown 格式的精彩评语，包含高频鼓励和一条实用的微调小建议。" }
      },
      required: ["score", "evaluation"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error) {
    console.error('API Error in /api/reading/evaluate-imitation:', error);
    res.status(500).json({
      score: 85,
      evaluation: '### 🚀 收到你的大作啦！\n由于天庭小路有些拥堵（系统繁忙），老师先给你打个 **85分** 保底！你写得感情非常真挚，下笔有力。继续坚持，你一定能写出更棒的文章！',
    });
  }
});

// API Route: 3. 读后感自动整理，输出精美结构化「读书笔记」
app.post('/api/reading/generate-note', async (req, res) => {
  try {
    const { bookTitle, chatHistory = [], materials = [], imitations = [] } = req.body;

    const formattedHistory = chatHistory
      .map((m: any) => `${m.sender === 'user' ? '孩子' : '搭子'}: ${m.text}`)
      .join('\n');

    const formattedMaterials = materials.map((m: any) => `[${m.category}] ${m.content}`).join('\n');
    const formattedImitations = imitations.map((i: any) => `[仿写/${i.technique}] 孩子作: ${i.copycatText}`).join('\n');

    const systemInstruction = `
你是一名富有创意的、善于启发和倾听的名著名师。
现在的任务是：根据这阵子孩子和你的“聊书”对话内容，以及孩子自己采集到的素材和写的仿写佳句，
自动梳理出一份真正体现孩子主观深度思考、绝不枯燥老套的【专属读书笔记】（Reading Portfolio）。
读书笔记必须是温暖、孩子视角、且极高大上的，使用 Markdown 排版，包含：
- 「我的奇思妙想」（孩子对话里流露出的最耀眼的脑洞和思考，多夸夸他的质疑精神！）
- 「我的成语/佳句积累」（整理孩子收藏或他写出的好句）
- 「人物大观察」（总结孩子对书中人物的喜恶与理由）
- 「我的阅读感悟」（帮他梳理出一条属于他自己的价值观：关于正义/勇敢/爱等）
`;

    const userPrompt = `
图书：《${bookTitle}》
在这本书中，孩子参与的对话和互动有：
${formattedHistory}

他所斩获的素材卡片：
${formattedMaterials}

他的得意仿写作品：
${formattedImitations}

请为他量身定制生成一篇闪闪发光的专属读书笔记。
请输出 JSON 格式：
{
  "title": "《${bookTitle}》之星空成长读书笔记",
  "content": "Markdown 文本"
}
`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        content: { type: Type.STRING, description: "Markdown 格式的读书笔记排版内容。" }
      },
      required: ["title", "content"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error) {
    console.error('API Error in /api/reading/generate-note:', error);
    res.status(500).json({
      title: '生成读书笔记遇到一点小阻碍',
      content: '### 💫 航线受到引力干扰\n好孩子，我们在抽取你的记忆碎片时，由于数据传送太拥堵，笔记只拼凑出了一部分。你可以点击页面上方的按钮重新试一试。你的每一句脑洞，都会在星空中熠熠生辉！',
    });
  }
});

// API Route: 4. 提供给家长的「孩子阅读深度和思考轨迹」报告生成
app.post('/api/reading/generate-report', async (req, res) => {
  try {
    const { chatCount, stats = {}, recentMessages = [], bookTitles = [] } = req.body;

    const formattedChats = recentMessages
      .map((m: any) => `${m.sender === 'user' ? '孩子' : '搭子'}: ${m.text}`)
      .join('\n');

    const systemInstruction = `
你是一位极其专业的少儿阅读心理与儿童文学研究专家。
现在需要为家长写一份详尽、客观又不失温情的【星空阅读思考报告】（Parent Report）。
你要分析孩子：
1. 思考深度（是否能发现文本背后的原因、是否会对角色做多角度辩证分析）
2. 语言表达力（词汇运用、仿写的词采、情感流露）
3. 想象创意（续写中展现出的独特天马行空的灵慧）
4. 核心优势、长处：比如“擅长在规则中寻找漏洞，充满侦探式逻辑”。
最后，根据其展现的阅读偏好，挑选并推荐1-2本适合的经典名著，并写上深情的推荐语。
在返回中还要输出4个量化的维度指标（0-100分）：思辨深度、词汇爆发力、文学渲染力、好奇心指数。
`;

    const userPrompt = `
本周孩子阅读了书籍：[${bookTitles.join(', ')}]
总对话次数：${chatCount || stats.totalChatsCount || 10}次
仿写大作数：${stats.imitationWorks?.length || 0}篇
素材斩获数：${stats.notebookMaterials?.length || 0}条

最近阅读片段对话：
${formattedChats}

请输出符合要求的 JSON 格式：
{
  "summary": "写给家长的卷首语及综述，赞美孩子的独特性",
  "coreStrengths": ["优势一", "优势二", "优势三"],
  "recommendedBooks": ["推荐书目一及推荐理由", "推荐书目二及推荐理由"],
  "metrics": {
    "criticalThinkingScore": 88,
    "vocabularyScore": 90,
    "literaryExpressionScore": 85,
    "curiosityScore": 95
  }
}
`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: "写给家长的儿童成长专业评语" },
        coreStrengths: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        recommendedBooks: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        metrics: {
          type: Type.OBJECT,
          properties: {
            criticalThinkingScore: { type: Type.INTEGER },
            vocabularyScore: { type: Type.INTEGER },
            literaryExpressionScore: { type: Type.INTEGER },
            curiosityScore: { type: Type.INTEGER }
          },
          required: ["criticalThinkingScore", "vocabularyScore", "literaryExpressionScore", "curiosityScore"]
        }
      },
      required: ["summary", "coreStrengths", "recommendedBooks", "metrics"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error) {
    console.error('API Error in /api/reading/generate-report:', error);
    res.status(500).json({
      summary: '这是一份临时的阅读报告。孩子最近对于名著逻辑和主旨充满了极大兴趣，在阅读中经常能有惊艳的想法，是个爱提问的小精灵。',
      coreStrengths: ['善于发问', '共情心灵'],
      recommendedBooks: ['《精卫填海》：关于恒久的信念历练', '《木偶奇遇记》：关于自省、诚实与责任'],
      metrics: {
        criticalThinkingScore: 82,
        vocabularyScore: 80,
        literaryExpressionScore: 78,
        curiosityScore: 90
      }
    });
  }
});

// ==========================================
// 🧑‍🏫 TEACHER BACKEND MEMORY SYSTEM & ENDPOINTS
// ==========================================

export interface StudentRecord {
  id: string;
  name: string;
  avatar: string;
  grade: 'junior' | 'middle' | 'senior';
  streakDays: number;
  points: number;
  totalDurationMinutes: number;
  lastActive: string;
  activeBook: string;
  notebookMaterialsCount: number;
  imitationWorksCount: number;
  stats: any; // UserStats
  chatsByBook: Record<string, any[]>;
  teacherFeedback: { id: string; text: string; date: string; from: string }[];
}

let studentsDb: StudentRecord[] = [
  {
    id: 'student-1',
    name: '小明（当前您模拟的学生）',
    avatar: '🎒',
    grade: 'middle',
    streakDays: 3,
    points: 120,
    totalDurationMinutes: 45,
    lastActive: '刚刚活跃',
    activeBook: '《西游记》',
    notebookMaterialsCount: 2,
    imitationWorksCount: 1,
    stats: {
      rankName: '温文儒雅书生',
      points: 120,
      streakDays: 3,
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
      ]
    },
    chatsByBook: {
      xiyouji: [
        { id: 'xy-init', sender: 'buddy', text: '嘿！小读者。我是你的启发式阅读搭子。最近我们在探讨《西游记》哦！你最喜欢书里哪一个角色，或者你觉得哪个情节让你感到疑问最大、最想不通呢？随便跟我聊聊，我不会评判对错，咱们一起聊明白！', timestamp: '10:00:00', thinking: '引导孩子挑起话题，并透露自己是一个会倾听、不评判的伙伴。' }
      ]
    },
    teacherFeedback: [
      { id: 'f-1', text: '小明，看到你在西游记中对孙悟空个性冲突的分析了，非常有主见，思辨分高达92分，老师为你骄傲！加油完成下一章！', date: '2026-06-11', from: '梁静老师（特级领读教师）' }
    ]
  },
  {
    id: 'student-2',
    name: '林佳佳',
    avatar: '👧',
    grade: 'middle',
    streakDays: 5,
    points: 195,
    totalDurationMinutes: 80,
    lastActive: '1小时前',
    activeBook: '《小王子》',
    notebookMaterialsCount: 3,
    imitationWorksCount: 2,
    stats: {
      rankName: '博古通今小学士',
      points: 195,
      streakDays: 5,
      totalDurationMinutes: 80,
      totalChatsCount: 14,
      badges: [
        { id: 'badge1', title: '西行初心', description: '读完第一本经典名著开启篇章', iconName: '🐒', unlocked: true, unlockedAt: '2026-06-08' },
        { id: 'badge2', title: '苏格拉底追问者', description: '在大师聊天中连续5次积极思索提问', iconName: '🦉', unlocked: true, unlockedAt: '2026-06-09' },
        { id: 'badge3', title: '妙笔生花', description: '获得一次90分以上的精彩仿写佳句评定', iconName: '✍️', unlocked: true, unlockedAt: '2026-06-10' }
      ],
      imitationWorks: [
        {
          id: 'w-init-2',
          bookId: 'littleprince',
          bookTitle: '小王子',
          technique: '拟人手法与情感寄托',
          original: '“如果你驯服了我，我的生活就一定会充满阳光。我将能够辨别一种与众不同的脚步声。其他的脚步声会让我躲进地底下。而你的脚步声却会像音乐一样，把我召唤出洞穴。”',
          prompt: '描写你心爱的玩具或者是你精心照料的盆栽植物。',
          copycatText: '当我走近我的小多肉时，它的胖叶子好像在对我微微摇晃。窗外吹过一阵风，别的植物都在沙沙叹息，只有它安静地听着我的琴声，好像它也懂我的快乐。',
          score: 95,
          evaluation: '### 🌟 温暖真挚的拟人名篇！\n\n佳佳，你的比拟非常有灵气！\n- **闪光点**：“别的植物都在沙沙叹息，只有它安静地听着我的琴声”，这种声音与静止的对比，把小多肉塑造成了你最忠诚、最懂你的知音。\n- **推荐语**：文字有强烈的画面感和治愈感，非常切合小王子关于‘驯服与羁绊’的主旨。继续笔耕不辍！',
          date: '2026-06-10'
        }
      ],
      notebookMaterials: [
        { id: 'm-2-1', bookId: 'littleprince', bookTitle: '小王子', content: '使沙漠显得美丽的，是它在什么地方藏着一口井。', source: '经典原文', category: '好句', date: '2026-06-09' },
        { id: 'm-2-2', bookId: 'littleprince', bookTitle: '小王子', content: '狐狸：用眼睛是看不见本质的，必须用心去寻找。', source: '星际旅伴感言', category: '感悟', date: '2026-06-09' }
      ]
    },
    chatsByBook: {
      littleprince: [
        { id: 'lp-c1', sender: 'buddy', text: '佳佳，你觉得狐狸提到被小王子“驯服”后，它再看麦田的时候会想些什么呢？', timestamp: '15:30:20', thinking: '追问关于驯服意象在生活中对应的羁绊感。' },
        { id: 'lp-c2', sender: 'user', text: '狐狸会觉得麦田有金色的头发的颜色，虽然麦子不吃，但它会因为看着麦田就想起小王子而开心。这就是有回忆的关系了！', timestamp: '15:32:00' },
        { id: 'lp-c3', sender: 'buddy', text: '太温暖了！“麦田因此有了颜色”。那么你身边有什么人或事物，也像狐狸看麦田一样，让你看到它就会想起特别的快乐吗？', timestamp: '15:33:10', thinking: '正向反馈，并引导孩子联系自身经验，达到深度感悟。' }
      ]
    },
    teacherFeedback: [
      { id: 'f-2', text: '佳佳，你对“陪伴与责任”的表达太好了！名师评分高达95分，不愧是班里的小作家。有时间可以挑战一下《西游记》中的师徒情感探讨哦。', date: '2026-06-11', from: '梁静老师' }
    ]
  },
  {
    id: 'student-3',
    name: '陆星辰',
    avatar: '👦',
    grade: 'senior',
    streakDays: 8,
    points: 240,
    totalDurationMinutes: 120,
    lastActive: '昨天',
    activeBook: '《西游记》',
    notebookMaterialsCount: 4,
    imitationWorksCount: 3,
    stats: {
      rankName: '学富五车大才子',
      points: 240,
      streakDays: 8,
      totalDurationMinutes: 120,
      totalChatsCount: 22,
      badges: [
        { id: 'badge1', title: '西行初心', description: '读完第一本经典名著开启篇章', iconName: '🐒', unlocked: true, unlockedAt: '2026-06-02' },
        { id: 'badge2', title: '苏格拉底追问者', description: '在大师聊天中连续5次积极思索提问', iconName: '🦉', unlocked: true, unlockedAt: '2026-06-04' },
        { id: 'badge3', title: '妙笔生花', description: '获得一次90分以上的精彩仿写佳句评定', iconName: '✍️', unlocked: true, unlockedAt: '2026-06-05' },
        { id: 'badge4', title: '星宿审判辩手', description: '在智趣辩论赛中顺利陈述自己的独特观点', iconName: '🛡️', unlocked: true, unlockedAt: '2026-06-07' }
      ],
      imitationWorks: [
        {
          id: 'w-init-3',
          bookId: 'xiyouji',
          bookTitle: '西游记',
          technique: '场面神态宏大渲染',
          original: '那大圣摇身一变，变作一万丈高躯，手执如意金箍棒，头顶三十三天，脚踏极九之渊，叱咤风雷，骇得天兵天将魂飞胆散。',
          prompt: '描写暴风雨来临前的天空和云朵，富有压迫感和震撼力。',
          copycatText: '云层如同黑色的重甲大兵，层层重叠，把午后的天空死死裹挟。突然一道白光扯破苍穹，闷雷在大地深处吼叫，风似利爪扫过白杨树冠，树木痛苦地躬下身去。',
          score: 96,
          evaluation: '### 🌟 极致的风眼震撼世界！\n\n星辰，你这处暴风雨描写气派雄浑、充满压迫感！\n- **闪光点**：“黑色的重甲大兵死死裹挟”、“风似利爪扫过”，你运用了极其凌厉的拟人与比喻，不亚于古典小说的英雄登场，非常具有戏剧张力！\n- **微调建议**：在字里行间再多添加一丝温度或泥土的“土腥味道”，会让场景更加立体的真实入微。极棒的表现！',
          date: '2026-06-05'
        }
      ],
      notebookMaterials: [
        { id: 'm-3-1', bookId: 'xiyouji', bookTitle: '西游记', content: '西牛贺洲无妖不有，实则是唐僧师徒各自内魔（傲、骄、贪、嗔）的精神外化映射。', source: '辩论精选', category: '感悟', date: '2026-06-06' }
      ]
    },
    chatsByBook: {
      xiyouji: [
        { id: 'xy-c1', sender: 'buddy', text: '星辰同学，你觉得为什么如来不直接把大藏真经驾一朵祥云送到东土，而必须让凡胎唐僧一步一步历经九九八十一难去取呢？这不是人为在增加摩擦成本吗？', timestamp: '11:10:05', thinking: '针对高年级学生，发起对名著‘行路本钱与心路炼狱’的终极质问，引发西游深层主旨的探讨。' },
        { id: 'xy-c2', sender: 'user', text: '因为如果能轻易得到，唐王 and 大众就不会珍惜，只会把它当作随便放着的废纸。而且，真经不只是那些纸，真正的经书是八十一难里磨砺出来的信念和师徒之间的信任。路上的经历就是最好的经书。', timestamp: '11:12:30' },
        { id: 'xy-c3', sender: 'buddy', text: '精辟！“经历才是真经”。这回答直入佛理精髓。那你觉得，我们现在在学校里、生活中，遇到的那些繁重功课、难关挫折，是不是也是我们的另一种“八十一难”？我们通过它们，正在取什么样的“真经”呢？', timestamp: '11:14:00', thinking: '高度极赞。同时将西征苦道与现代中学生的求知、成长困境相联结，实现完美的实践融通。' }
      ]
    },
    teacherFeedback: [
      { id: 'f-3', text: '星辰，你的名言“经历才是真经”让梁老师也豁然开朗。高年级特级报告中对你哲学思辨深度的评价极为准确。继续保持高水准！', date: '2026-06-10', from: '梁静老师' }
    ]
  },
  {
    id: 'student-4',
    name: '陈子睿',
    avatar: '👦',
    grade: 'junior',
    streakDays: 1,
    points: 75,
    totalDurationMinutes: 20,
    lastActive: '3天前',
    activeBook: '《西游记》',
    notebookMaterialsCount: 1,
    imitationWorksCount: 0,
    stats: {
      rankName: '稚气未脱童生',
      points: 75,
      streakDays: 1,
      totalDurationMinutes: 20,
      totalChatsCount: 3,
      badges: [
        { id: 'badge1', title: '西行初心', description: '读完第一本经典名著开启篇章', iconName: '🐒', unlocked: true, unlockedAt: '2026-06-08' }
      ],
      imitationWorks: [],
      notebookMaterials: [
        { id: 'm-4-1', bookId: 'xiyouji', bookTitle: '西游记', content: '行者在火焰山一调芭蕉扇。大圣求扇虽碰壁，但还是变作小虫进铁扇公主肚子里，真好玩！', source: '妙语感触', category: '好句', date: '2026-06-08' }
      ]
    },
    chatsByBook: {
      xiyouji: [
        { id: 'xy-j1', sender: 'buddy', text: '睿睿，你最喜欢猴哥变化成什么妖魔鬼怪或者可爱的小虫子呀？为什么他变得那么好玩？', timestamp: '16:00:00', thinking: '面向低年级孩童调取最喜闻乐见的“七十二变”意象启发。' },
        { id: 'xy-j2', sender: 'user', text: '我最喜欢他变成小虫虫，悄悄钻进铁扇公主喝的茶里去！这样她就不得不把扇子交出来了。我觉得大圣好聪明，但是不太礼貌。', timestamp: '16:02:15' },
        { id: 'xy-j3', sender: 'buddy', text: '哈哈，睿睿说得对！大圣虽然本领大、脑筋转得快，但在礼貌上确实被铁扇公主怪罪了哦（zhe shi shei de cuo ni）。如果你是大圣，在借不到扇子的时候，你有没有更好的、既有礼貌又能借到扇子的神仙办法呢？', timestamp: '16:03:50', thinking: '利用孩童纯真的是非判度（不礼貌），引发合作沟通和礼貌谈判的行为反思，充满温情互动。' }
      ]
    },
    teacherFeedback: []
  }
];

// Teacher GET Endpoint: List all students
app.get('/api/teacher/students', (req, res) => {
  try {
    // Return student dossiers summarized for the dashboard
    const summary = studentsDb.map(s => ({
      id: s.id,
      name: s.name,
      avatar: s.avatar,
      grade: s.grade,
      streakDays: s.streakDays,
      points: s.points,
      totalDurationMinutes: s.totalDurationMinutes,
      lastActive: s.lastActive,
      activeBook: s.activeBook,
      notebookMaterialsCount: s.stats?.notebookMaterials?.length || s.notebookMaterialsCount,
      imitationWorksCount: s.stats?.imitationWorks?.length || s.imitationWorksCount,
      totalChatsCount: s.stats?.totalChatsCount || 3,
      feedbackCount: s.teacherFeedback.length
    }));
    res.json(summary);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Teacher GET Endpoint: Single student details
app.get('/api/teacher/student/:id', (req, res) => {
  try {
    const student = studentsDb.find(s => s.id === req.params.id);
    if (!student) {
      return res.status(404).json({ error: '找不到该学生记录' });
    }
    res.json(student);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Teacher POST Endpoint: Synchronize active student stats from current live browser session
app.post('/api/teacher/student/:id/sync', (req, res) => {
  try {
    const { stats, chatsByBook, activeBook } = req.body;
    const studentIdx = studentsDb.findIndex(s => s.id === req.params.id);
    
    if (studentIdx !== -1) {
      const student = studentsDb[studentIdx];
      student.stats = stats;
      student.chatsByBook = chatsByBook;
      student.points = stats.points;
      student.streakDays = stats.streakDays;
      student.totalDurationMinutes = stats.totalDurationMinutes;
      student.activeBook = `《${activeBook || '西游记'}》`;
      student.notebookMaterialsCount = stats.notebookMaterials?.length || 0;
      student.imitationWorksCount = stats.imitationWorks?.length || 0;
      student.lastActive = '刚刚在线';
      
      res.json({ success: true, updated: student });
    } else {
      res.status(404).json({ error: '找不到对应学生进行同步' });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Teacher POST Endpoint: Send feedback/message to student
app.post('/api/teacher/student/:id/feedback', (req, res) => {
  try {
    const { text, from = '梁静老师' } = req.body;
    const student = studentsDb.find(s => s.id === req.params.id);
    if (!student) {
      return res.status(404).json({ error: '找不到该学生' });
    }
    const newFeedback = {
      id: `fb-${Date.now()}`,
      text: text,
      date: new Date().toISOString().split('T')[0],
      from: from
    };
    student.teacherFeedback.unshift(newFeedback);
    res.json({ success: true, feedback: newFeedback });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Student GET Endpoint: Fetch my teacher feedbacks
app.get('/api/student/:id/feedback', (req, res) => {
  try {
    const student = studentsDb.find(s => s.id === req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student.teacherFeedback || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// END OF🧑‍🏫 TEACHER BACKEND MEMORY SYSTEM
// ==========================================

// Server bootstrap mechanism wrapping to allow async Node setup
async function bootstrap() {
  if (process.env.NODE_ENV === 'production') {
    // Production server: Serve Vite compiled static package
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    
    // SPA Fallback: Any route other than APIs should return index.html
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Development server: Setup Vite middleware
    console.log('Starting Reading Buddy server in development mode mit HMR off...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[OK] Server running on exclusive container port is http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal Server Bootstrap error:', err);
});
