import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3'; 
import { 
  Shield, Battery, Zap, Activity, Search, Settings, FileText, Cpu, 
  Share2, Maximize, Menu, ChevronRight, Target, User, GraduationCap, 
  Users, IdCard, TrendingUp, Calendar, Lock, CheckCircle2, PlayCircle, 
  MessageSquare, Sparkles, Send, Bot, Camera, Upload, RefreshCw,
  AlertTriangle, BrainCircuit, Lightbulb
} from 'lucide-react';

// ============================================================================
// 🛠️ 【部署配置区】
// ============================================================================
// ✅ 开启本地图片模式
const USE_LOCAL_IMAGES = true; 
const ASSETS = {
  logo: "/logo.png",      
  avatar: "/avatar1.png"  
};

// ✅ 后端地址配置函数
// 解决 "Failed to parse URL" 错误的关键：
// 在预览环境 (blob:) 中，必须使用绝对路径 (https://...)
// 在正式部署后，推荐使用相对路径 (/api/chat) 以避免跨域问题
const getBackendUrl = () => {
  // 简单判断是否在预览环境或本地
  const isPreview = typeof window !== 'undefined' && (
    window.location.protocol === 'blob:' || 
    window.location.hostname === 'localhost' ||
    window.location.hostname.includes('127.0.0.1')
  );

  if (isPreview) {
    // ⚠️ 预览模式：使用你之前的 Worker 地址作为临时后端
    // 请确保这个 Worker 已经更新了最新的 functions/api/chat.js 代码
    return "https://autumn-bird-4fb2.qtian1123.workers.dev";
  } else {
    // 🚀 正式部署：使用 Cloudflare Pages Functions 路径
    return "/api/chat";
  }
};

// ============================================================================
// 📊 数据定义
// ============================================================================

const STUDENT_PROFILE = {
  name: "余新倩",
  id: "2024085201",
  major: "新能源汽车技术专业",
  class: "新能源2402班",
  defaultAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Annie"
};

const GROWTH_DATA = [
  { stage: '入学初评', score: 45, date: '23.09' },
  { stage: '理论考核', score: 62, date: '23.12' },
  { stage: '实训I期', score: 74, date: '24.03' },
  { stage: '年中总结', score: 78, date: '24.06' },
  { stage: '当前水平', score: 85, date: '24.09' },
];

const GRAPH_DATA = {
  nodes: [
    { id: 'root', name: '新能源汽车年审员', group: 'core', val: 30, status: 'mastered', progress: 78, desc: '具备新能源汽车安全技术检验的核心能力，熟悉GB 38900-2020标准。' },
    { id: 'safety', name: '高压安全检测', group: 'safety', val: 16, status: 'mastered', progress: 85, desc: '掌握高压系统安全操作规范、漏电监测及应急处理。' },
    { id: 'battery', name: '动力电池检测', group: 'battery', val: 16, status: 'mastered', progress: 60, desc: '动力电池SOH、一致性、外观及气密性检测。' },
    { id: 'drive', name: '驱动系统检测', group: 'drive', val: 14, status: 'mastered', progress: 45, desc: '电机运行状态、控制器逻辑及传动系统检查。' },
    { id: 'chassis', name: '底盘与制动', group: 'chassis', val: 14, status: 'mastered', progress: 90, desc: '底盘部件、再生制动性能及轮胎悬架检测。' },
    { id: 'obd', name: '电子电控(OBD)', group: 'electronic', val: 14, status: 'mastered', progress: 30, desc: 'OBD通讯协议、故障码分析及数据流解读。' },
    { id: 'regulations', name: '法规与标准', group: 'standard', val: 12, status: 'mastered', progress: 100, desc: 'GB 38900-2020 检验流程与判定标准。' },
    { id: 's1', name: '绝缘电阻检测', group: 'safety', val: 6, status: 'mastered' },
    { id: 's2', name: '漏电保护测试', group: 'safety', val: 6, status: 'mastered' },
    { id: 's3', name: '高压互锁(HVIL)', group: 'safety', val: 6, status: 'pending' }, 
    { id: 's4', name: '防护装备(PPE)', group: 'safety', val: 5, status: 'mastered' },
    { id: 's5', name: '电位均衡测试', group: 'safety', val: 5, status: 'pending' },
    { id: 's6', name: '消防应急处理', group: 'safety', val: 5, status: 'mastered' },
    { id: 's7', name: '放电操作规范', group: 'safety', val: 5, status: 'mastered' },
    { id: 'b1', name: '电池外观查验', group: 'battery', val: 6, status: 'mastered' },
    { id: 'b2', name: 'SOH健康度评估', group: 'battery', val: 7, status: 'pending' },
    { id: 'b3', name: '压差一致性', group: 'battery', val: 6, status: 'mastered' },
    { id: 'b4', name: '热管理系统', group: 'battery', val: 5, status: 'pending' },
    { id: 'b5', name: '充电接口检测', group: 'battery', val: 6, status: 'mastered' },
    { id: 'b6', name: '电池包气密性', group: 'battery', val: 6, status: 'pending' },
    { id: 'b7', name: '防爆阀检查', group: 'battery', val: 5, status: 'mastered' },
    { id: 'b8', name: '极柱氧化检测', group: 'battery', val: 5, status: 'mastered' },
    { id: 'd1', name: '驱动电机异响', group: 'drive', val: 5, status: 'mastered' },
    { id: 'd2', name: '电机控制器', group: 'drive', val: 5, status: 'pending' },
    { id: 'd3', name: '能量回收测试', group: 'drive', val: 6, status: 'mastered' },
    { id: 'd4', name: '减速器油液', group: 'drive', val: 5, status: 'pending' },
    { id: 'd5', name: '旋变传感器', group: 'drive', val: 5, status: 'pending' },
    { id: 'd6', name: '冷却水路检查', group: 'drive', val: 5, status: 'mastered' },
    { id: 'c1', name: '高压线束走向', group: 'chassis', val: 5, status: 'mastered' },
    { id: 'c2', name: '电池包护板', group: 'chassis', val: 5, status: 'mastered' },
    { id: 'c3', name: '轮胎磨损', group: 'chassis', val: 5, status: 'mastered' },
    { id: 'c4', name: '电子驻车(EPB)', group: 'chassis', val: 5, status: 'mastered' },
    { id: 'c5', name: '空气悬架检测', group: 'chassis', val: 5, status: 'pending' },
    { id: 'c6', name: '四轮定位数据', group: 'chassis', val: 5, status: 'pending' },
    { id: 'e1', name: 'BMS数据流', group: 'electronic', val: 6, status: 'pending' },
    { id: 'e2', name: '故障码(DTC)', group: 'electronic', val: 7, status: 'mastered' },
    { id: 'e3', name: '仪表指示灯', group: 'electronic', val: 5, status: 'mastered' },
    { id: 'e4', name: 'VCU通讯状态', group: 'electronic', val: 6, status: 'mastered' },
    { id: 'e5', name: 'CAN总线电压', group: 'electronic', val: 6, status: 'pending' },
    { id: 'e6', name: '软件版本校验', group: 'electronic', val: 5, status: 'pending' },
    { id: 'r1', name: '唯一性检查(VIN)', group: 'standard', val: 6, status: 'mastered' },
    { id: 'r2', name: '外廓尺寸测量', group: 'standard', val: 5, status: 'mastered' },
    { id: 'r3', name: '整备质量核查', group: 'standard', val: 5, status: 'pending' },
    { id: 'r4', name: '反光标识查验', group: 'standard', val: 5, status: 'mastered' },
  ],
  links: [
    { source: 'root', target: 'safety' }, { source: 'root', target: 'battery' }, { source: 'root', target: 'drive' },
    { source: 'root', target: 'chassis' }, { source: 'root', target: 'obd' }, { source: 'root', target: 'regulations' },
    { source: 'safety', target: 's1' }, { source: 'safety', target: 's2' }, { source: 'safety', target: 's3' },
    { source: 'safety', target: 's4' }, { source: 'safety', target: 's5' }, { source: 'safety', target: 's6' }, { source: 'safety', target: 's7' },
    { source: 'battery', target: 'b1' }, { source: 'battery', target: 'b2' }, { source: 'battery', target: 'b3' },
    { source: 'battery', target: 'b4' }, { source: 'battery', target: 'b5' }, { source: 'battery', target: 'b6' },
    { source: 'battery', target: 'b7' }, { source: 'battery', target: 'b8' },
    { source: 'drive', target: 'd1' }, { source: 'drive', target: 'd2' }, { source: 'drive', target: 'd3' },
    { source: 'drive', target: 'd4' }, { source: 'drive', target: 'd5' }, { source: 'drive', target: 'd6' },
    { source: 'chassis', target: 'c1' }, { source: 'chassis', target: 'c2' }, { source: 'chassis', target: 'c3' },
    { source: 'chassis', target: 'c4' }, { source: 'chassis', target: 'c5' }, { source: 'chassis', target: 'c6' },
    { source: 'obd', target: 'e1' }, { source: 'obd', target: 'e2' }, { source: 'obd', target: 'e3' },
    { source: 'obd', target: 'e4' }, { source: 'obd', target: 'e5' }, { source: 'obd', target: 'e6' },
    { source: 'regulations', target: 'r1' }, { source: 'regulations', target: 'r2' }, { source: 'regulations', target: 'r3' }, { source: 'regulations', target: 'r4' },
    { source: 'b2', target: 'e1' }, { source: 'd3', target: 'c3' }, { source: 'b4', target: 'd6' }, { source: 's1', target: 'e5' },
  ]
};

const COLORS = {
  core: '#ffffff', safety: '#ef4444', battery: '#22c55e', drive: '#eab308',
  chassis: '#3b82f6', electronic: '#a855f7', standard: '#06b6d4',
};
const PENDING_COLOR = '#334155';
const CORE_NODE_IDS = ['root', 'safety', 'battery', 'drive', 'chassis', 'obd', 'regulations'];

// ---------------------- 子组件 ----------------------

const RadarChart = ({ data }) => {
  const size = 200;
  const center = size / 2;
  const radius = 70;
  const totalAxes = data.length;
  
  const getCoordinates = (value, index) => {
    const angle = (Math.PI * 2 * index) / totalAxes - Math.PI / 2;
    const r = (value / 100) * radius;
    return [center + Math.cos(angle) * r, center + Math.sin(angle) * r];
  };

  const polyPoints = data.map((d, i) => getCoordinates(d.value, i)).map(p => p.join(',')).join(' ');
  const gridLevels = [25, 50, 75, 100];

  return (
    <div className="flex justify-center items-center py-4 relative">
      <svg width={size} height={size} className="overflow-visible">
        {gridLevels.map((level) => (
          <polygon
            key={level}
            points={data.map((_, i) => {
              const [x, y] = getCoordinates(level, i);
              return `${x},${y}`;
            }).join(' ')}
            fill="none" stroke="#1e293b" strokeWidth="1"
          />
        ))}
        {data.map((item, i) => {
          const [x, y] = getCoordinates(100, i);
          return (
            <g key={i}>
              <line x1={center} y1={center} x2={x} y2={y} stroke="#334155" strokeWidth="1" />
              <text x={x * 1.15 - (x < center ? 20 : -5)} y={y * 1.15 - (y < center ? 10 : -10)} fill="#94a3b8" fontSize="10" textAnchor="middle">
                {item.subject}
              </text>
            </g>
          );
        })}
        <polygon points={polyPoints} fill="rgba(59, 130, 246, 0.5)" stroke="#3b82f6" strokeWidth="2" />
        {data.map((d, i) => {
          const [x, y] = getCoordinates(d.value, i);
          return <circle key={i} cx={x} cy={y} r="3" fill="#60a5fa" />;
        })}
      </svg>
    </div>
  );
};

const GrowthChart = ({ data }) => {
  const width = 260;
  const height = 140;
  const padding = 20;
  const getX = (index) => padding + (index * (width - 2 * padding) / (data.length - 1));
  const getY = (score) => height - padding - ((score / 100) * (height - 2 * padding));
  const points = data.map((d, i) => `${getX(i)},${getY(d.score)}`).join(' ');
  const areaPoints = `${getX(0)},${height - padding} ${points} ${getX(data.length - 1)},${height - padding}`;

  return (
    <div className="py-2">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[20, 40, 60, 80, 100].map(score => (
          <line key={score} x1={padding} y1={getY(score)} x2={width - padding} y2={getY(score)} stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
        ))}
        <path d={`M ${areaPoints} Z`} fill="url(#areaGradient)" />
        <polyline points={points} fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((d, i) => (
          <g key={i}>
            <circle cx={getX(i)} cy={getY(d.score)} r="3" fill="#22c55e" stroke="#020617" strokeWidth="1.5" />
            <text x={getX(i)} y={getY(d.score) - 8} textAnchor="middle" fill="#86efac" fontSize="10" fontWeight="bold">{d.score}</text>
            <text x={getX(i)} y={height - 5} textAnchor="middle" fill="#64748b" fontSize="9">{d.date}</text>
             {(i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)) && (
               <text x={getX(i)} y={height + 10} textAnchor="middle" fill="#475569" fontSize="8">{d.stage}</text>
             )}
          </g>
        ))}
      </svg>
    </div>
  );
};

const AITutorPanel = ({ selectedNode }) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    setMessages([
      { role: 'ai', text: `你好！我是你的 AI 技能导师。检测到你正在查看【${selectedNode.name}】模块。${selectedNode.status === 'pending' ? '看来这个模块你还没有掌握，需要我为你制定一个快速学习计划吗？' : '你已经掌握了这个模块，我们可以进行一些进阶的案例分析或者模拟考核。'}` }
    ]);
  }, [selectedNode]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const callGemini = async (prompt) => {
    setLoading(true);
    try {
      const systemContext = `You are an expert tutor in New Energy Vehicle (NEV). Topic: ${selectedNode.name}. Status: ${selectedNode.status}. Keep response concise in Chinese.`;
      
      // ✅ 使用工具函数获取正确的 URL，避免 Blob 环境下 URL 解析错误
      const targetUrl = getBackendUrl();
      console.log("正在请求后端:", targetUrl);

      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
           messages: [{ role: "user", content: prompt }],
           context: systemContext
        })
      });

      // 尝试解析 JSON，如果解析失败（比如 404 返回 HTML），则抛出更友好的错误
      let data;
      try {
        data = await response.json();
      } catch (e) {
        throw new Error("后端服务未响应 JSON 数据，请检查是否已部署 API。");
      }
      
      if (!response.ok) {
         throw new Error(data.error || `请求失败 (${response.status})`);
      }

      if (data.reply) {
        setMessages(prev => [...prev, { role: 'ai', text: data.reply }]);
      } else {
        throw new Error("AI 没有返回有效内容");
      }

    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'ai', text: `抱歉，出错了: ${error.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    callGemini(text);
  };

  const handleQuickAction = (action) => {
    const prompts = {
      plan: `请为我详细规划一下【${selectedNode.name}】的学习路径，包含理论和实操重点。`,
      explain: `请用通俗易懂的语言解释一下【${selectedNode.name}】的核心概念。`,
      quiz: `针对【${selectedNode.name}】出这道单选题，包含答案解析。`
    };
    const text = prompts[action];
    setMessages(prev => [...prev, { role: 'user', text }]);
    callGemini(text);
  };

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-gradient-to-tr from-purple-500 to-blue-500' : 'bg-slate-700'}`}>
              {msg.role === 'ai' ? <Sparkles className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-slate-300" />}
            </div>
            <div className={`p-3 rounded-2xl text-sm leading-relaxed max-w-[85%] ${msg.role === 'ai' ? 'bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-tl-none' : 'bg-blue-600 text-white rounded-tr-none'}`}>
              {msg.text.split('\n').map((line, i) => <p key={i} className={i > 0 ? "mt-1" : ""}>{line}</p>)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
             <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center shrink-0"><Bot className="w-4 h-4 text-white animate-bounce" /></div>
             <div className="bg-slate-800/80 px-4 py-3 rounded-2xl rounded-tl-none border border-slate-700/50 flex gap-1 items-center">
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
             </div>
          </div>
        )}
      </div>
      <div className="px-4 py-2 flex gap-2 overflow-x-auto custom-scrollbar">
        <button onClick={() => handleQuickAction('plan')} className="shrink-0 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full text-xs text-blue-400 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> 学习规划</button>
        <button onClick={() => handleQuickAction('explain')} className="shrink-0 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full text-xs text-purple-400 flex items-center gap-1"><FileText className="w-3 h-3" /> 核心概念</button>
        <button onClick={() => handleQuickAction('quiz')} className="shrink-0 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full text-xs text-emerald-400 flex items-center gap-1"><Target className="w-3 h-3" /> 模拟考核</button>
      </div>
      <div className="p-4 border-t border-slate-800 bg-[#0a1025]">
        <div className="relative">
          <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="输入您的问题..." className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-4 pr-10 py-3 text-sm focus:outline-none focus:border-blue-500 text-slate-200 placeholder-slate-500" />
          <button onClick={handleSend} disabled={!inputText.trim() || loading} className="absolute right-2 top-2 p-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg text-white"><Send className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
};

// ---------------------- 主组件 ----------------------

export default function NEVSkillGraph() {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const zoomRef = useRef(null);
  const svgSelectionRef = useRef(null);
  const simulationNodesRef = useRef([]);
  const nodesSelectionRef = useRef(null);
  
  const [isGraphLoading, setIsGraphLoading] = useState(true);
  const [graphError, setGraphError] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [activeTab, setActiveTab] = useState('details');
  
  // New States for AI Report
  const [aiReport, setAiReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const [userAvatar, setUserAvatar] = useState(STUDENT_PROFILE.defaultAvatar);
  const [appLogo, setAppLogo] = useState(null);
  const avatarInputRef = useRef(null);
  const logoInputRef = useRef(null);

  // 初始化图片
  useEffect(() => {
    if (USE_LOCAL_IMAGES) {
      setAppLogo(ASSETS.logo);
      setUserAvatar(ASSETS.avatar);
      return;
    }
    const savedAvatar = localStorage.getItem('nev_student_avatar');
    const savedLogo = localStorage.getItem('nev_app_logo');
    if (savedAvatar) setUserAvatar(savedAvatar);
    if (savedLogo) setAppLogo(savedLogo);
  }, []);

  // ✅ D3 初始化逻辑 (保持不变)
  useEffect(() => {
    let simulation = null;
    const timer = setTimeout(() => {
      if (!svgRef.current || !containerRef.current) {
        setGraphError("容器未找到");
        return;
      }

      try {
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;

        if (width === 0 || height === 0) return;

        d3.select(svgRef.current).selectAll("*").remove();

        const svg = d3.select(svgRef.current)
          .attr("viewBox", [0, 0, width, height])
          .attr("width", width)
          .attr("height", height);

        svgSelectionRef.current = svg;
        const containerGroup = svg.append("g");
        const defs = svg.append("defs");
        
        // 滤镜 & 波浪路径
        const filter = defs.append("filter").attr("id", "glow");
        filter.append("feGaussianBlur").attr("stdDeviation", "2.5").attr("result", "coloredBlur");
        const feMerge = filter.append("feMerge");
        feMerge.append("feMergeNode").attr("in", "coloredBlur");
        feMerge.append("feMergeNode").attr("in", "SourceGraphic");

        defs.append("path")
          .attr("id", "wavePath")
          .attr("d", "M0,0 Q50,10 100,0 T200,0 T300,0 T400,0 T500,0 T600,0 V300 H0 Z")
          .style("stroke", "none"); 

        const nodesData = GRAPH_DATA.nodes.map(d => ({ ...d }));
        const linksData = GRAPH_DATA.links.map(d => ({ ...d }));
        
        simulationNodesRef.current = nodesData;

        // 力导向图
        simulation = d3.forceSimulation(nodesData)
          .force("link", d3.forceLink(linksData).id(d => d.id).distance(120)) 
          .force("charge", d3.forceManyBody().strength(-600))
          .force("center", d3.forceCenter(width / 2, height / 2))
          .force("collide", d3.forceCollide().radius(d => d.val * 3));

        const link = containerGroup.append("g")
          .attr("stroke", "#334155").attr("stroke-opacity", 0.6)
          .selectAll("line")
          .data(linksData).join("line")
          .attr("stroke", d => (d.source.status === 'pending' || d.target.status === 'pending') ? "#1e293b" : "#334155")
          .attr("stroke-dasharray", d => (d.source.status === 'pending' || d.target.status === 'pending') ? "4 4" : "none")
          .attr("stroke-width", d => Math.sqrt(d.value || 1) * 1.5);

        const node = containerGroup.append("g")
          .selectAll("g")
          .data(nodesData).join("g")
          .call(d3.drag()
            .on("start", (event) => { if (!event.active) simulation.alphaTarget(0.3).restart(); event.subject.fx = event.subject.x; event.subject.fy = event.subject.y; })
            .on("drag", (event) => { event.subject.fx = event.x; event.subject.fy = event.y; })
            .on("end", (event) => { if (!event.active) simulation.alphaTarget(0); event.subject.fx = null; event.subject.fy = null; }));
        
        nodesSelectionRef.current = node;

        // 绘制节点
        const leafNodes = node.filter(d => !CORE_NODE_IDS.includes(d.id));
        leafNodes.append("circle")
          .attr("r", d => d.val * 2)
          .attr("fill", d => d.status === 'pending' ? PENDING_COLOR : (COLORS[d.group] || '#cbd5e1'))
          .attr("stroke", d => d.status === 'pending' ? "#475569" : "#fff")
          .attr("stroke-width", d => d.status === 'pending' ? 1 : 1.5)
          .attr("stroke-dasharray", d => d.status === 'pending' ? "3 3" : "none")
          .attr("fill-opacity", d => d.status === 'pending' ? 0.4 : 1)
          .style("filter", d => d.status === 'pending' ? "none" : "url(#glow)")
          .style("cursor", "pointer");

        const coreNodes = node.filter(d => CORE_NODE_IDS.includes(d.id));
        coreNodes.each(function(d) {
          const g = d3.select(this);
          const radius = d.val * 2.5; 
          const color = COLORS[d.group] || '#3b82f6';
          const uniqueId = `clip-${d.id}`;

          g.append("defs").append("clipPath").attr("id", uniqueId).append("circle").attr("r", radius);
          g.append("circle").attr("r", radius).attr("fill", "#0f172a").attr("stroke", color).attr("stroke-width", 2).style("filter", "url(#glow)");

          const waveGroup = g.append("g").attr("clip-path", `url(#${uniqueId})`);
          const progress = (d.progress !== undefined && d.progress !== null) ? d.progress : 0;
          const progressHeight = (progress / 100) * (radius * 2);
          const startY = radius - progressHeight;

          waveGroup.append("use").attr("href", "#wavePath").attr("fill", color).attr("opacity", 0.3).attr("class", "wave-anim-slow").attr("x", -200).attr("y", startY + 5); 
          waveGroup.append("use").attr("href", "#wavePath").attr("fill", color).attr("opacity", 0.6).attr("class", "wave-anim-fast").attr("x", -200).attr("y", startY);

          const fontSize = Math.max(12, radius / 2.2); 
          g.append("text").text(`${progress}%`).attr("dy", "0.3em").attr("text-anchor", "middle").attr("fill", "#fff").style("font-size", `${fontSize}px`).style("font-weight", "bold").style("text-shadow", "0 1px 4px rgba(0,0,0,0.9)").style("pointer-events", "none");
        });

        // 交互
        node
          .on("click", (event, d) => { event.stopPropagation(); setSelectedNode(d); flyTo(d); })
          .on("mouseover", function(event, d) {
            const isCore = CORE_NODE_IDS.includes(d.id);
            d3.select(this).select("circle").attr("stroke", "#fbbf24").attr("stroke-width", isCore ? 4 : 3);
          })
          .on("mouseout", function(event, d) {
            if (selectedNode?.id !== d.id) updateNodeStyles();
          });

        leafNodes.append("text").text(d => d.name).attr("x", d => d.val * 2 + 5).attr("y", 4).style("font-size", "12px").style("fill", d => d.status === 'pending' ? "#64748b" : "#e2e8f0").style("pointer-events", "none").style("text-shadow", "0 1px 3px rgba(0,0,0,0.8)");
        coreNodes.append("text").text(d => d.name).attr("y", d => d.val * 2.5 + 16).attr("text-anchor", "middle").style("font-size", "12px").style("font-weight", "bold").style("fill", "#fff").style("pointer-events", "none").style("text-shadow", "0 1px 3px rgba(0,0,0,1)");

        simulation.on("tick", () => {
          link.attr("x1", d => d.source.x).attr("y1", d => d.source.y).attr("x2", d => d.target.x).attr("y2", d => d.target.y);
          node.attr("transform", d => `translate(${d.x},${d.y})`);
        });

        const zoom = d3.zoom().scaleExtent([0.1, 4]).on("zoom", (event) => containerGroup.attr("transform", event.transform));
        zoomRef.current = zoom;
        svg.call(zoom).on("dblclick.zoom", null);

        if (!selectedNode) setSelectedNode(GRAPH_DATA.nodes[0]);
        setIsGraphLoading(false);

      } catch (error) {
        console.error("D3 Render Error:", error);
        setGraphError(error.message || "D3 图表渲染失败");
        setIsGraphLoading(false);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (simulation) simulation.stop();
    };
  }, []);

  useEffect(() => { updateNodeStyles(); }, [selectedNode]);

  const updateNodeStyles = () => {
    if (!nodesSelectionRef.current) return;
    nodesSelectionRef.current.each(function(d) {
       const g = d3.select(this);
       const isCore = CORE_NODE_IDS.includes(d.id);
       const isSelected = d.id === selectedNode?.id;
       if (isCore) {
         g.select("circle").transition().duration(300).attr("stroke", isSelected ? "#fbbf24" : (COLORS[d.group] || '#fff')).attr("stroke-width", isSelected ? 4 : 2);
       } else {
         g.select("circle").transition().duration(300).attr("stroke", isSelected ? "#fbbf24" : (d.status === 'pending' ? "#475569" : "#fff")).attr("stroke-width", isSelected ? 4 : (d.status === 'pending' ? 1 : 1.5));
       }
    });
  };

  const flyTo = (node) => {
    if (!svgSelectionRef.current || !zoomRef.current || !containerRef.current) return;
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const scale = 1.2;
    const transform = d3.zoomIdentity.translate(width / 2, height / 2).scale(scale).translate(-node.x, -node.y);
    svgSelectionRef.current.transition().duration(750).call(zoomRef.current.transform, transform);
  };

  const handleImageUpload = (e, type) => {
    if (USE_LOCAL_IMAGES) { alert("当前为部署模式，请直接替换项目文件夹中的图片文件。"); return; }
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'logo') { setAppLogo(reader.result); localStorage.setItem('nev_app_logo', reader.result); } 
        else { setUserAvatar(reader.result); localStorage.setItem('nev_student_avatar', reader.result); }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetImages = () => {
    localStorage.removeItem('nev_app_logo');
    localStorage.removeItem('nev_student_avatar');
    setAppLogo(null);
    setUserAvatar(STUDENT_PROFILE.defaultAvatar);
  };

  // ✅ New Feature: Generate AI Report
  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      // Prepare stats for AI
      const masteredNodes = GRAPH_DATA.nodes.filter(n => n.status === 'mastered').map(n => n.name).join(', ');
      const pendingNodes = GRAPH_DATA.nodes.filter(n => n.status === 'pending').map(n => n.name).join(', ');
      
      const prompt = `
        我是一名新能源汽车技术专业的学生。请根据我的技能掌握情况生成一份简短的【学习诊断报告】。
        
        【已掌握技能】: ${masteredNodes}
        【待学习技能】: ${pendingNodes}
        
        请分析我的优势和短板，并给出接下来的学习重点建议。请用 Markdown 格式输出，包含小标题。不要太长，控制在200字以内。
      `;

      // ✅ 使用工具函数获取正确的 URL
      const targetUrl = getBackendUrl();
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      // 尝试解析
      let data;
      try {
        data = await response.json();
      } catch (e) {
        throw new Error("后端服务未响应 JSON 数据。");
      }

      if (data.reply) {
        setAiReport(data.reply);
      } else {
        throw new Error("无数据返回");
      }
    } catch (error) {
      setAiReport("报告生成失败，请稍后重试。如果在预览环境，请确保 Worker 地址配置正确。");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const stats = {
    totalPoints: GRAPH_DATA.nodes.length,
    mastered: GRAPH_DATA.nodes.filter(n => n.status === 'mastered').length,
    pending: GRAPH_DATA.nodes.filter(n => n.status === 'pending').length,
  };

  const radarData = [{ subject: '高压安全', value: 90 }, { subject: '电池诊断', value: 75 }, { subject: '底盘机械', value: 85 }, { subject: '电子电控', value: 60 }, { subject: '法规标准', value: 95 }];

  return (
    <div className="flex flex-col h-screen bg-[#020617] text-slate-200 font-sans overflow-hidden" style={{ height: '100vh', width: '100vw', background: '#020617', color: 'white' }}>
      {!USE_LOCAL_IMAGES && (
        <>
          <input type="file" ref={logoInputRef} onChange={(e) => handleImageUpload(e, 'logo')} className="hidden" accept="image/*" />
          <input type="file" ref={avatarInputRef} onChange={(e) => handleImageUpload(e, 'avatar')} className="hidden" accept="image/*" />
        </>
      )}

      <header className="h-16 border-b border-slate-800 bg-[#0a1025]/80 backdrop-blur-md flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-3">
          <div onClick={() => !USE_LOCAL_IMAGES && logoInputRef.current.click()} className={`group relative ${!USE_LOCAL_IMAGES ? 'cursor-pointer' : ''}`} title={!USE_LOCAL_IMAGES ? "点击更换Logo" : "Logo"}>
            <div className="p-2 bg-blue-600 rounded-lg shadow-[0_0_15px_rgba(37,99,235,0.5)] overflow-hidden w-10 h-10 flex items-center justify-center">
              {appLogo ? <img src={appLogo} alt="Logo" className="w-full h-full object-contain" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} /> : <Activity className="w-6 h-6 text-white" />}
              <Activity className="w-6 h-6 text-white hidden" />
            </div>
            {!USE_LOCAL_IMAGES && <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"><Upload className="w-4 h-4 text-white" /></div>}
          </div>
          <div><h1 className="text-xl font-bold tracking-wider text-white">新能源汽车年审员 <span className="text-blue-400">能力图谱</span></h1><p className="text-xs text-slate-400">NEV Inspector Competence Graph v2.0</p></div>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative group"><input type="text" placeholder="搜索知识点..." className="bg-slate-900 border border-slate-700 rounded-full px-4 py-1.5 w-64 text-sm focus:outline-none focus:border-blue-500 transition-colors" /><Search className="w-4 h-4 absolute right-3 top-2 text-slate-500" /></div>
          <div className="flex gap-4 text-slate-400 items-center">
            {!USE_LOCAL_IMAGES && (localStorage.getItem('nev_app_logo') || localStorage.getItem('nev_student_avatar')) && <button onClick={handleResetImages} title="重置为默认图片" className="p-1 hover:text-white transition-colors"><RefreshCw className="w-4 h-4" /></button>}
            <Settings className="w-5 h-5 cursor-pointer hover:text-white transition-colors" /><Share2 className="w-5 h-5 cursor-pointer hover:text-white transition-colors" /><div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 border-2 border-slate-800"></div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex relative" style={{ height: 'calc(100vh - 64px)' }}>
        <aside className="w-72 bg-[#0a1025]/60 border-r border-slate-800 backdrop-blur-sm flex flex-col z-10 transition-all duration-300 overflow-y-auto custom-scrollbar">
          <div className="p-5 border-b border-slate-800 bg-gradient-to-br from-slate-900/80 to-slate-900/20">
            <div className="flex items-center gap-4 mb-3">
              <div className={`relative group ${!USE_LOCAL_IMAGES ? 'cursor-pointer' : ''}`} onClick={() => !USE_LOCAL_IMAGES && avatarInputRef.current.click()} title={!USE_LOCAL_IMAGES ? "点击更换头像" : "头像"}>
                <div className="w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20">
                    <div className="w-full h-full rounded-full bg-slate-800 overflow-hidden flex items-center justify-center relative">
                      {userAvatar ? <img src={userAvatar} alt="Student" className="w-full h-full object-cover" /> : <User className="w-8 h-8 text-slate-400" />}
                      {!USE_LOCAL_IMAGES && <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><Camera className="w-5 h-5 text-white/90" /></div>}
                    </div>
                </div>
                <div className="absolute -bottom-1 -right-1 bg-green-500 border-2 border-slate-900 w-4 h-4 rounded-full" title="在线"></div>
              </div>
              <div className="flex-1 min-w-0"><h2 className="text-base font-bold text-white truncate">{STUDENT_PROFILE.name}</h2><div className="flex items-center gap-1 mt-1 text-xs text-blue-400"><GraduationCap className="w-3 h-3" /><span className="truncate">{STUDENT_PROFILE.major}</span></div></div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
               <div className="bg-slate-800/50 px-2 py-1.5 rounded border border-slate-700/50 flex flex-col"><span className="text-slate-500 mb-0.5 flex items-center gap-1"><Users className="w-3 h-3" /> 班级</span><span className="text-slate-200 font-medium truncate" title={STUDENT_PROFILE.class}>{STUDENT_PROFILE.class}</span></div>
               <div className="bg-slate-800/50 px-2 py-1.5 rounded border border-slate-700/50 flex flex-col"><span className="text-slate-500 mb-0.5 flex items-center gap-1"><IdCard className="w-3 h-3" /> 学号</span><span className="text-slate-200 font-medium truncate" title={STUDENT_PROFILE.id}>{STUDENT_PROFILE.id}</span></div>
            </div>
          </div>
          
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50"><div className="text-xs text-slate-400 mb-1">已掌握</div><div className="text-2xl font-bold text-emerald-400 flex items-center gap-2">{stats.mastered}<span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded">个</span></div></div>
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50"><div className="text-xs text-slate-400 mb-1">待学习</div><div className="text-2xl font-bold text-slate-400 flex items-center gap-2">{stats.pending}<span className="text-[10px] px-1.5 py-0.5 bg-slate-500/20 text-slate-400 rounded">个</span></div></div>
            </div>
            
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2"><Menu className="w-4 h-4" /> 核心模块导航</h3>
              <div className="space-y-1">
                {[{ id: 'safety', label: '高压安全', icon: Shield, color: 'text-red-400' }, { id: 'battery', label: '动力电池', icon: Battery, color: 'text-green-400' }, { id: 'drive', label: '驱动系统', icon: Zap, color: 'text-yellow-400' }, { id: 'chassis', label: '底盘检测', icon: Target, color: 'text-blue-400' }, { id: 'obd', label: '电子电控', icon: Cpu, color: 'text-purple-400' }, { id: 'regulations', label: '法规标准', icon: FileText, color: 'text-cyan-400' }].map((item) => (
                  <button key={item.id} onClick={() => { 
                    const node = simulationNodesRef.current.find(n => n.id === item.id); 
                    if (node) { 
                      setSelectedNode(node); 
                      flyTo(node); 
                    } 
                  }} className={`w-full flex items-center justify-between p-3 rounded-lg transition-all hover:bg-slate-800/80 group ${selectedNode?.id === item.id ? 'bg-slate-800 ring-1 ring-blue-500/50' : 'bg-transparent'}`}>
                    <div className="flex items-center gap-3"><item.icon className={`w-4 h-4 ${item.color}`} /><span className="text-sm">{item.label}</span></div>
                    <div className="flex items-center gap-2"><span className={`text-xs font-bold ${item.id === 'battery' || item.id === 'drive' || item.id === 'obd' ? 'text-yellow-500' : 'text-emerald-500'}`}>{GRAPH_DATA.nodes.find(n => n.id === item.id)?.progress || 0}%</span><ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-slate-300" /></div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-auto p-4 border-t border-slate-800 bg-slate-900/50">
             <div className="flex items-center justify-between text-xs text-slate-500 mb-2"><span>图谱完成度</span><span>{Math.round((stats.mastered / stats.totalPoints) * 100)}%</span></div>
             <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden"><div className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full rounded-full" style={{ width: `${(stats.mastered / stats.totalPoints) * 100}%` }}></div></div>
          </div>
        </aside>

        <div className="flex-1 relative overflow-hidden bg-radial-gradient" ref={containerRef} style={{ background: '#020617' }}>
          <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
          
          {graphError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 bg-slate-900/90 z-50 p-4">
              <AlertTriangle className="w-12 h-12 mb-4" />
              <h3 className="text-xl font-bold mb-2">出错了</h3>
              <p className="text-sm text-red-200 bg-red-900/30 p-4 rounded-lg font-mono border border-red-800">{graphError}</p>
              <p className="text-xs text-slate-500 mt-4">请尝试刷新页面或检查控制台(F12)</p>
            </div>
          ) : isGraphLoading && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-500 z-50">
              <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mr-2"></div>
              图谱加载中...
            </div>
          )}

          <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing"></svg>
          <div className="absolute top-4 right-4 flex gap-2">
            <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-full border border-slate-800 text-xs text-slate-400"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> 已掌握</div>
            <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-full border border-slate-800 text-xs text-slate-400"><span className="w-2 h-2 rounded-full border border-dashed border-slate-400 bg-slate-700"></span> 未完成</div>
          </div>
          <div className="absolute bottom-6 right-6 flex flex-col gap-2">
            <button className="p-2 bg-slate-800 text-slate-300 rounded-lg border border-slate-700 hover:bg-slate-700 hover:text-white shadow-lg"><Maximize className="w-5 h-5" /></button>
            <button className="p-2 bg-slate-800 text-slate-300 rounded-lg border border-slate-700 hover:bg-slate-700 hover:text-white shadow-lg"><Share2 className="w-5 h-5" /></button>
          </div>
        </div>

        <aside className="w-80 bg-[#0a1025]/80 border-l border-slate-800 backdrop-blur-md flex flex-col z-10 transition-all">
          <div className="p-4 border-b border-slate-800">
             <div className="flex gap-1 bg-slate-900 p-1 rounded-lg">
               <button onClick={() => setActiveTab('details')} className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${activeTab === 'details' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>知识详情</button>
               <button onClick={() => setActiveTab('analysis')} className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${activeTab === 'analysis' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>能力分析</button>
               <button onClick={() => setActiveTab('growth')} className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${activeTab === 'growth' ? 'bg-green-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}>成长轨迹</button>
               <button onClick={() => setActiveTab('ai-tutor')} className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${activeTab === 'ai-tutor' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}><div className="flex items-center justify-center gap-1"><MessageSquare className="w-3 h-3" /> AI导师</div></button>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar h-full">
            {activeTab === 'ai-tutor' && selectedNode ? (
              <AITutorPanel selectedNode={selectedNode} />
            ) : selectedNode ? (
              <div className="p-5 space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${selectedNode.group === 'core' ? 'bg-white/10 text-white border-white/20' : selectedNode.group === 'safety' ? 'bg-red-500/10 text-red-400 border-red-500/20' : selectedNode.group === 'battery' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>{selectedNode.group.toUpperCase()}</div>
                    {selectedNode.status === 'mastered' ? ( <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20"><CheckCircle2 className="w-3 h-3" /> 已掌握</div> ) : ( <div className="flex items-center gap-1 text-slate-400 text-xs font-bold bg-slate-700/50 px-2 py-0.5 rounded border border-slate-600 border-dashed"><Lock className="w-3 h-3" /> 未完成</div> )}
                  </div>
                  <h2 className="text-2xl font-bold text-white">{selectedNode.name}</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">{selectedNode.desc || '该知识点主要涉及新能源汽车年审过程中的具体技术要求与操作规范，是保障车辆安全运行的关键环节。'}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700"><div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">掌握程度</div><div className={`text-xl font-bold ${selectedNode.status === 'mastered' ? 'text-blue-400' : 'text-slate-500'}`}>{selectedNode.progress ? `${selectedNode.progress}%` : (selectedNode.status === 'mastered' ? '100%' : '0%')}</div><div className="w-full bg-slate-700 h-1 mt-2 rounded-full"><div className={`h-1 rounded-full ${selectedNode.status === 'mastered' ? 'bg-blue-500' : 'bg-slate-600'}`} style={{ width: selectedNode.progress ? `${selectedNode.progress}%` : (selectedNode.status === 'mastered' ? '100%' : '0%') }}></div></div></div>
                  <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700"><div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">关联课程</div><div className="text-xl font-bold text-purple-400">3 门</div><div className="text-[10px] text-slate-500 mt-1">预计 4.5 学时</div></div>
                </div>

                {activeTab === 'analysis' && (
                   <div className="space-y-4 animate-fade-in">
                     <div className="bg-slate-800/30 rounded-xl p-2 border border-slate-700/50">
                       <h3 className="text-xs font-semibold text-center text-slate-400 mb-2">综合能力评估</h3>
                       <RadarChart data={radarData} />
                       <div className="space-y-2 mt-2 px-2">
                         <div className="flex justify-between text-xs"><span className="text-slate-400">理论基础</span><span className="text-white">优秀</span></div>
                         <div className="flex justify-between text-xs"><span className="text-slate-400">实操技能</span><span className="text-yellow-400">良好</span></div>
                       </div>
                     </div>
                     
                     {/* ✨ AI Intelligent Report Section ✨ */}
                     <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 rounded-xl p-4 border border-indigo-500/30">
                       <h3 className="text-sm font-bold text-indigo-300 mb-3 flex items-center gap-2">
                         <BrainCircuit className="w-4 h-4" /> AI 智能学习建议
                       </h3>
                       
                       {aiReport ? (
                         <div className="text-xs text-slate-200 leading-relaxed space-y-2 animate-fade-in">
                           {aiReport.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                           <button onClick={() => setAiReport(null)} className="mt-2 text-[10px] text-indigo-400 underline">重新生成</button>
                         </div>
                       ) : (
                         <div className="text-center py-2">
                           <p className="text-xs text-slate-400 mb-3">点击下方按钮，Gemini 将根据您的图谱数据分析优劣势，并定制学习计划。</p>
                           <button 
                             onClick={handleGenerateReport} 
                             disabled={isGeneratingReport}
                             className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-indigo-900/50 transition-all flex items-center justify-center gap-2 disabled:bg-slate-700 disabled:cursor-not-allowed"
                           >
                             {isGeneratingReport ? (
                               <><span className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full"></span> 正在分析数据...</>
                             ) : (
                               <><Lightbulb className="w-3 h-3" /> 生成 AI 诊断报告</>
                             )}
                           </button>
                         </div>
                       )}
                     </div>
                   </div>
                )}
                
                {activeTab === 'growth' && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="bg-slate-800/30 rounded-xl p-3 border border-slate-700/50">
                      <h3 className="text-xs font-semibold text-center text-slate-400 mb-4 flex items-center justify-center gap-2"><TrendingUp className="w-3 h-3 text-green-400" /> 技能成长趋势</h3>
                      <GrowthChart data={GROWTH_DATA} />
                      <div className="mt-2 flex justify-between text-[10px] text-slate-500 px-1"><span>近期成长速度：<span className="text-green-400 font-bold">+4.5%</span> / 月</span></div>
                    </div>
                    <div className="space-y-3">
                       <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2"><Calendar className="w-4 h-4 text-blue-500" />关键里程碑</h3>
                      <div className="relative pl-4 border-l border-slate-700 space-y-4">
                        {GROWTH_DATA.slice().reverse().map((item, index) => (
                          <div key={index} className="relative">
                           <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-[#0a1025] ${index === 0 ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></div>
                           <div className="flex justify-between items-start"><div><p className="text-xs text-slate-500 mb-0.5">{item.date}</p><p className={`text-sm ${index === 0 ? 'text-white font-medium' : 'text-slate-400'}`}>{item.stage}</p></div><div className="text-right"><span className={`text-sm font-bold ${index === 0 ? 'text-green-400' : 'text-slate-500'}`}>{item.score}分</span></div></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'details' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2"><Target className="w-4 h-4 text-blue-500" /> 考核要点</h3>
                      <ul className="space-y-2">{['操作流程规范性', '设备使用准确性', '结果判定依据', '安全防护措施'].map((pt, i) => <li key={i} className="flex items-start gap-2 text-sm text-slate-300"><span className={`w-1.5 h-1.5 rounded-full mt-1.5 ${selectedNode.status === 'mastered' ? 'bg-blue-500' : 'bg-slate-600'}`}></span>{pt}</li>)}</ul>
                    </div>
                    {selectedNode.status === 'mastered' ? (
                      <div className="animate-fade-in">
                        <h3 className="text-sm font-semibold text-emerald-400 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> 已完成</h3>
                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3"><p className="text-xs text-emerald-200 mb-2">您已通过该模块的考核，掌握程度良好。</p><button className="w-full py-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors">进入复习与进阶</button></div>
                      </div>
                    ) : (
                      <div className="animate-fade-in">
                        <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2"><PlayCircle className="w-4 h-4 text-yellow-500" /> 完成路径 (Recommended Path)</h3>
                        <div className="relative pl-4 border-l border-slate-700 space-y-4">
                           <div className="relative"><div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-yellow-500 ring-4 ring-[#0a1025] animate-pulse"></div><p className="text-xs text-yellow-500 mb-0.5 font-bold">Step 1: 待开始</p><div className="bg-slate-800 p-2 rounded border border-slate-700 mt-1 cursor-pointer hover:border-yellow-500/50 transition-colors"><p className="text-sm text-slate-200">基础理论：GB/T 38900标准解读</p><span className="text-[10px] text-slate-500">视频课程 · 45分钟</span></div></div>
                           <div className="relative"><div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-slate-600 ring-4 ring-[#0a1025]"></div><p className="text-xs text-slate-500 mb-0.5">Step 2</p><div className="bg-slate-800 p-2 rounded border border-slate-700 mt-1 opacity-60"><p className="text-sm text-slate-200">实操演练：{selectedNode.name}</p><span className="text-[10px] text-slate-500">VR实训室 · 60分钟</span></div></div>
                        </div>
                        <button className="w-full mt-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-blue-900/50 transition-all flex items-center justify-center gap-2">开始学习</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center"><Search className="w-12 h-12 mb-4 opacity-20" /><p>点击图谱中的节点查看详细信息</p></div>
            )}
          </div>
        </aside>
      </main>
      <style>{`.bg-radial-gradient { background: radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%); } .custom-scrollbar::-webkit-scrollbar { width: 4px; } .custom-scrollbar::-webkit-scrollbar-track { background: #0f172a; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; } .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; } @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } } .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; } @keyframes waveMove { 0% { transform: translateX(0); } 100% { transform: translateX(-200px); } } .wave-anim-fast { animation: waveMove 3s linear infinite; } .wave-anim-slow { animation: waveMove 6s linear infinite; }`}</style>
    </div>
  );
}