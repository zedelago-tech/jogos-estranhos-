/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Palette, 
  Printer, 
  RefreshCcw, 
  Plus, 
  Download, 
  X, 
  ChevronRight,
  Anchor,
  Skull,
  Mail,
  Car,
  Phone,
  Clock,
  Plane,
  Gift,
  Book,
  DoorClosed,
  CheckCircle2,
  Trash2,
  Sparkles,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// --- TYPES ---
type Difficulty = 'easy' | 'medium' | 'hard' | 'all';

interface Story {
  id: number;
  difficulty: 'easy' | 'medium' | 'hard';
  title: string;
  mystery: string;
  solution: string;
  icon: keyof typeof ICON_MAP;
}

interface ColorScheme {
  [key: string]: string;
}

// --- CONSTANTS ---
const ICON_MAP = {
  rope: Skull, 
  mirror: RefreshCcw,
  letter: Mail,
  car: Car,
  phone: Phone,
  clock: Clock,
  plane: Plane,
  gift: Gift,
  book: Book,
  door: DoorClosed,
  skull: Skull,
  anchor: Anchor,
};

const STORY_DATABASE: Story[] = [
  {
    id: 1,
    difficulty: 'easy',
    title: "O Homem no Quarto Escuro",
    mystery: "Um homem acorda em um quarto escuro sem ninguém ao redor. Quando descobre uma corda, tira a própria vida. Como chegou a essa decisão tão rápida?",
    solution: "Era um acrobata de circo. Acordou pendurado por uma corda de segurança e, desorientado no escuro, acreditou que havia caído. Sua reação foi trágica.",
    icon: 'rope'
  },
  {
    id: 2,
    difficulty: 'medium',
    title: "Morte no Deserto",
    mystery: "Um homem é encontrado morto no meio do deserto, segurando um palito de fósforo quebrado. Não há pegadas ao redor. Como ele morreu?",
    solution: "Ele estava em um balão de ar quente que perdia altitude. Os passageiros sortearam palitos para decidir quem pularia para salvar os outros. Ele tirou o palito quebrado.",
    icon: 'plane'
  },
  {
    id: 3,
    difficulty: 'hard',
    title: "O Restaurante do Albatroz",
    mystery: "Um homem entra em um restaurante, pede carne de albatroz, dá uma mordida e sai para se matar. Por quê?",
    solution: "Ele foi náufrago com o filho. O filho morreu e um companheiro lhe deu 'carne de albatroz' para ele sobreviver. Ao provar a carne real, percebeu que na verdade comeu seu próprio filho na ilha.",
    icon: 'gift'
  },
  {
    id: 4,
    difficulty: 'easy',
    title: "O Som da Morte",
    mystery: "Um homem está morto em um carro com uma carta na mão. Ele ouviu algo no rádio e parou o carro para se matar. O que ele ouviu?",
    solution: "O homem era um músico cego. O locutor disse que o concerto que ele gravou seria transmitido, mas ouviu um silêncio total. Ele percebeu que a gravação falhou e sua carreira acabou.",
    icon: 'letter'
  },
  {
    id: 5,
    difficulty: 'medium',
    title: "O Elevador",
    mystery: "Um homem mora no 10º andar. Sempre que chove, ele sobe de elevador até o seu andar. Quando não chove, ele sobe até o 7º e vai o resto de escada. Por quê?",
    solution: "Ele é um anão. Só alcança o botão do 10º andar com o guarda-chuva. Sem ele, só alcança até o 7º.",
    icon: 'door'
  },
  {
    id: 6,
    difficulty: 'hard',
    title: "O Veneno no Gelo",
    mystery: "Duas pessoas bebem o mesmo drink de uma jarra ao mesmo tempo. Uma morre e a outra não. Como?",
    solution: "O veneno estava nos cubos de gelo. Uma pessoa bebeu rápido antes do gelo derreter. A outra bebeu devagar, dando tempo ao veneno para se misturar à bebida.",
    icon: 'clock'
  },
  {
    id: 7,
    difficulty: 'easy',
    title: "O Casal Desaparecido",
    mystery: "Um casal é encontrado morto no meio de um campo, rodeado por 53 bicicletas. O que aconteceu?",
    solution: "O 'campo' era um campo de jogo de cartas (baralho). As 'bicicletas' são a marca de cartas Bicycle. Havia uma carta a mais (53), indicando trapaça que levou a um duelo mortal.",
    icon: 'book'
  },
  {
    id: 8,
    difficulty: 'medium',
    title: "A Chamada Fatal",
    mystery: "Um homem atende o telefone, ouve uma voz, desliga e morre. Ele não estava doente. Como isso aconteceu?",
    solution: "Ele estava em um hospital, no pulmão de aço que dependia de energia elétrica. Alguém ligou por engano para o quadro de manutenção pedindo para desligar a força para testes.",
    icon: 'phone'
  },
  {
    id: 9,
    difficulty: 'hard',
    title: "O Espelho Quebrado",
    mystery: "Um homem olha para um espelho, vê algo, grita 'não!' e cai morto. Não havia ninguém no quarto. O que ele viu?",
    solution: "Era um faroleiro. Ele viu pelo espelho que a luz do farol estava apagada, o que significava que o navio em que sua família estava acabara de bater nas rochas por culpa dele.",
    icon: 'mirror'
  },
  {
    id: 10,
    difficulty: 'easy',
    title: "O Homem no Carro",
    mystery: "Um homem está em um carro. Ele vê três portas: uma de ouro, uma de prata e uma de bronze. Qual ele abre primeiro?",
    solution: "A porta do carro.",
    icon: 'car'
  },
  {
    id: 11,
    difficulty: 'hard',
    title: "O Pára-quedista",
    mystery: "Um homem é encontrado morto no meio de um campo de trigo, segurando um pacote fechado. Como ele morreu?",
    solution: "Ele saltou de um avião, mas seu pára-quedas (o pacote) não abriu.",
    icon: 'plane'
  },
  {
    id: 12,
    difficulty: 'easy',
    title: "O Estranho no Funeral",
    mystery: "Uma mulher mata sua própria irmã durante o funeral de sua mãe. Por quê?",
    solution: "Ela viu um homem lindo no funeral da mãe e não pediu seu contato. Ela esperava que ele aparecesse no funeral da irmã também.",
    icon: 'letter'
  },
  {
    id: 13,
    difficulty: 'medium',
    title: "Um Copo d'Água",
    mystery: "Um homem entra em um bar e pede um copo d'água. O barman saca uma arma e aponta para ele. O homem diz 'obrigado' e sai. Por quê?",
    solution: "O homem estava com soluços. O susto causado pelo barman o curou.",
    icon: 'phone'
  },
  {
    id: 14,
    difficulty: 'hard',
    title: "O Bloco de Gelo",
    mystery: "Um homem é encontrado enforcado no centro de um quarto vazio, trancado por dentro. Não há móveis, apenas uma poça d'água abaixo dele. Como ele fez isso?",
    solution: "Ele subiu em um grande bloco de gelo para alcançar a corda. O gelo derreteu, deixando-o pendurado e a poça no chão.",
    icon: 'rope'
  },
  {
    id: 15,
    difficulty: 'easy',
    title: "O Atleta no Deserto",
    mystery: "Um homem é encontrado morto no meio do deserto. Ele está perfeitamente vestido e não há sinais de luta, calor ou sede. O que aconteceu?",
    solution: "Ele era um mergulhador. Estava nadando quando um avião de combate a incêndios o sugou do oceano e o despejou sobre um incêndio no deserto.",
    icon: 'plane'
  },
  {
    id: 16,
    difficulty: 'easy',
    title: "O Veneno Lento",
    mystery: "Um homem entra em um bar e pede um drink. O barman serve. O homem bebe um gole, agradece e sai. Ele morre 5 minutos depois. O barman é inocente. O que houve?",
    solution: "O homem era um criminoso escondido. Ele pediu um drink específico para confirmar que o barman o reconheceu. O gelo continha veneno de efeito retardado colocado por ele mesmo antes da fuga para não ser capturado vivo.",
    icon: 'clock'
  },
  {
    id: 17,
    difficulty: 'medium',
    title: "A Carta Que Mata",
    mystery: "Um homem recebe uma carta, lê o conteúdo e morre de susto instantaneamente. O que dizia a carta?",
    solution: "A carta era de sua esposa, enviada há 20 anos, dizendo que o veria em breve. Ele era um guardião de farol que acreditava que ela havia morrido no mar décadas atrás após o naufrágio que ele causou.",
    icon: 'letter'
  },
  {
    id: 18,
    difficulty: 'hard',
    title: "Silêncio Subterrâneo",
    mystery: "Um grupo de exploradores está em uma caverna. De repente, um deles apaga a lanterna e todos morrem. Por quê?",
    solution: "Eles eram mineiros em uma mina com gases inflamáveis. A lanterna começou a faiscar; ele a apagou para evitar explosão, mas no escuro todos caíram em um abismo profundo.",
    icon: 'skull'
  },
  {
    id: 19,
    difficulty: 'medium',
    title: "O Pesca-Vidas",
    mystery: "Um homem é encontrado morto em um barco, cercado por flores, mas sem ferimentos. O mar está calmo. Como ele morreu?",
    solution: "Ele era um entregador de flores em um barco. O motor falhou e ele ficou à deriva. Morreu de inanição cercado por presentes que nunca entregou.",
    icon: 'gift'
  },
  {
    id: 20,
    difficulty: 'easy',
    title: "O Carro Desligado",
    mystery: "Um homem empurra seu carro até um hotel. Assim que chega, ele percebe que faliu. O que aconteceu?",
    solution: "Ele estava jogando Banco Imobiliário (Monopoly).",
    icon: 'car'
  },
  {
    id: 21,
    difficulty: 'easy',
    title: "O Homem no Farol",
    mystery: "Um homem sobe em um farol, apaga a luz e vai dormir. No dia seguinte, ele se mata ao ler o jornal. Por quê?",
    solution: "Ele era o faroleiro. Ao ler o jornal, viu que centenas de pessoas morreram em um naufrágio porque o farol estava apagado.",
    icon: 'mirror'
  },
  {
    id: 22,
    difficulty: 'medium',
    title: "Morte na Neve",
    mystery: "Um homem é encontrado morto em uma cabana trancada por dentro no meio da neve. Não há janelas e a única porta está trancada por dentro. Ele morreu de frio, mas o aquecedor estava ligado. Como?",
    solution: "A cabana era na verdade o compartimento de carga de um avião que caiu nos Andes. Ele sobreviveu à queda, mas morreu de hipotermia antes do resgate chegar.",
    icon: 'plane'
  },
  {
    id: 23,
    difficulty: 'hard',
    title: "O Cego com Fome",
    mystery: "Um cego em uma ilha deserta come carne de gaivota e se mata. Por quê?",
    solution: "Ele foi náufrago com o filho. O filho morreu e um amigo lhe deu 'carne de gaivota'. Ao provar a carne real em um restaurante depois do resgate, percebeu que na ilha ele comeu o próprio filho.",
    icon: 'gift'
  },
  {
    id: 24,
    difficulty: 'easy',
    title: "O Relógio Parado",
    mystery: "Um homem olha para o relógio e percebe que vai morrer. Como ele sabe?",
    solution: "Ele é um mergulhador e percebeu que seu oxigênio acabou, marcando o tempo exato em que ele perderá a consciência.",
    icon: 'clock'
  },
  {
    id: 25,
    difficulty: 'medium',
    title: "O Passageiro Extra",
    mystery: "Um avião cai e todos morrem. Dois dias depois, um sobrevivente é encontrado, mas ele não estava na lista de passageiros. Quem é ele?",
    solution: "Ele era o co-piloto, que por algum motivo burocrático ou erro técnico não constava na lista de passageiros daquele voo específico.",
    icon: 'plane'
  },
  {
    id: 26,
    difficulty: 'hard',
    title: "A Corda do Destino",
    mystery: "Um homem decide se matar. Ele acende uma vela, coloca uma corda no pescoço e apaga a luz. Ele sobrevive. Por quê?",
    solution: "Ele estava em cima de um bloco de gelo. Ele esperava que a vela derretesse o gelo lentamente, mas ele desistiu e apagou a vela antes que o gelo ficasse baixo o suficiente para enforcá-lo.",
    icon: 'rope'
  },
  {
    id: 27,
    difficulty: 'easy',
    title: "O Pote de Geleia",
    mystery: "Uma mulher abre um pote de geleia e começa a chorar. Por quê?",
    solution: "Ela encontrou o anel de noivado do marido que estava desaparecido há meses, percebendo que ele foi assassinado e colocado dentro do carregamento da fábrica.",
    icon: 'gift'
  },
  {
    id: 28,
    difficulty: 'medium',
    title: "O Barulho do Trem",
    mystery: "Um homem está em um trem. O trem entra em um túnel, o homem tira uma arma e se mata. Por quê?",
    solution: "Ele tinha acabado de passar por uma cirurgia para recuperar a visão. Ao entrar no túnel e ficar tudo escuro, ele pensou que a cirurgia tinha falhado e que ele ficara cego novamente.",
    icon: 'plane'
  },
  {
    id: 30,
    difficulty: 'easy',
    title: "A Porta Trancada",
    mystery: "Um homem entra em um quarto, tranca a porta e morre de medo ao ver uma luz brilhar. Por quê?",
    solution: "Ele estava em uma câmara de execução por cadeira elétrica e a luz indicava que a corrente seria ligada.",
    icon: 'door'
  }
];

const PRESETS: Record<string, ColorScheme> = {
  'Padrão': {
    '--bg-primary': '#ffffff',
    '--bg-secondary': '#f3f4f6',
    '--text-primary': '#000000',
    '--text-secondary': '#4b5563',
    '--text-tertiary': '#9ca3af',
    '--border-color': '#e5e7eb',
    '--border-secondary': '#d1d5db',
    '--card-border': '#000000',
    '--icon-stroke': '#000000',
    '--badge-border': '#000000',
    '--accent-color': '#000000',
    '--button-bg': '#000000',
    '--button-text': '#ffffff',
    '--button-hover': '#333333',
  },
  'Escuro': {
    '--bg-primary': '#111827',
    '--bg-secondary': '#1f2937',
    '--text-primary': '#f9fafb',
    '--text-secondary': '#9ca3af',
    '--text-tertiary': '#6b7280',
    '--border-color': '#374151',
    '--border-secondary': '#4b5563',
    '--card-border': '#ffffff',
    '--icon-stroke': '#ffffff',
    '--badge-border': '#ffffff',
    '--accent-color': '#ffffff',
    '--button-bg': '#ffffff',
    '--button-text': '#111827',
    '--button-hover': '#e5e7eb',
  },
  'Oceano': {
    '--bg-primary': '#f0f9ff',
    '--bg-secondary': '#e0f2fe',
    '--text-primary': '#0c4a6e',
    '--text-secondary': '#075985',
    '--text-tertiary': '#0369a1',
    '--border-color': '#bae6fd',
    '--border-secondary': '#7dd3fc',
    '--card-border': '#0284c7',
    '--icon-stroke': '#0284c7',
    '--badge-border': '#0284c7',
    '--accent-color': '#0369a1',
    '--button-bg': '#0284c7',
    '--button-text': '#ffffff',
    '--button-hover': '#0369a1',
  },
  'Floresta': {
    '--bg-primary': '#f0fdf4',
    '--bg-secondary': '#dcfce7',
    '--text-primary': '#14532d',
    '--text-secondary': '#166534',
    '--text-tertiary': '#15803d',
    '--border-color': '#bbf7d0',
    '--border-secondary': '#86efac',
    '--card-border': '#16a34a',
    '--icon-stroke': '#16a34a',
    '--badge-border': '#16a34a',
    '--accent-color': '#15803d',
    '--button-bg': '#16a34a',
    '--button-text': '#ffffff',
    '--button-hover': '#15803d',
  },
  'Pôr do Sol': {
    '--bg-primary': '#fffaf0',
    '--bg-secondary': '#ffedd5',
    '--text-primary': '#7c2d12',
    '--text-secondary': '#9a3412',
    '--text-tertiary': '#c2410c',
    '--border-color': '#fed7aa',
    '--border-secondary': '#fdba74',
    '--card-border': '#ea580c',
    '--icon-stroke': '#ea580c',
    '--badge-border': '#ea580c',
    '--accent-color': '#c2410c',
    '--button-bg': '#ea580c',
    '--button-text': '#ffffff',
    '--button-hover': '#c2410c',
  },
  'Cereja': {
    '--bg-primary': '#fff1f2',
    '--bg-secondary': '#ffe4e6',
    '--text-primary': '#881337',
    '--text-secondary': '#9f1239',
    '--text-tertiary': '#be123c',
    '--border-color': '#fecdd3',
    '--border-secondary': '#fda4af',
    '--card-border': '#e11d48',
    '--icon-stroke': '#e11d48',
    '--badge-border': '#e11d48',
    '--accent-color': '#be123c',
    '--button-bg': '#e11d48',
    '--button-text': '#ffffff',
    '--button-hover': '#be123c',
  },
  'Menta': {
    '--bg-primary': '#f0fdfa',
    '--bg-secondary': '#ccfbf1',
    '--text-primary': '#134e4a',
    '--text-secondary': '#115e59',
    '--text-tertiary': '#0f766e',
    '--border-color': '#99f6e4',
    '--border-secondary': '#5eead4',
    '--card-border': '#0d9488',
    '--icon-stroke': '#0d9488',
    '--badge-border': '#0d9488',
    '--accent-color': '#0f766e',
    '--button-bg': '#0d9488',
    '--button-text': '#ffffff',
    '--button-hover': '#0f766e',
  },
  'Monocromático': {
    '--bg-primary': '#ffffff',
    '--bg-secondary': '#f9fafb',
    '--text-primary': '#000000',
    '--text-secondary': '#374151',
    '--text-tertiary': '#6b7280',
    '--border-color': '#d1d5db',
    '--border-secondary': '#9ca3af',
    '--card-border': '#111827',
    '--icon-stroke': '#111827',
    '--badge-border': '#111827',
    '--accent-color': '#111827',
    '--button-bg': '#111827',
    '--button-text': '#ffffff',
    '--button-hover': '#374151',
  },
};

// --- HELPER COMPONENTS ---
const CardIcon = ({ name, className }: { name: keyof typeof ICON_MAP, className: string }) => {
  const IconComponent = ICON_MAP[name] || HelpCircleIcon;
  return <IconComponent className={className} strokeWidth={1.5} />;
};

const HelpCircleIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
);

function GameRules() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="bg-[var(--bg-primary)] p-8 rounded-2xl border border-[var(--border-color)] shadow-sm">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <ChevronRight className="text-[var(--accent-color)]" /> Como Jogar
        </h3>
        <ul className="space-y-4 text-[var(--text-secondary)] text-sm">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center font-bold text-xs">1</span>
            <p>O <strong>Mestre</strong> escolhe um cartão e lê o mistério (frente) para os jogadores.</p>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center font-bold text-xs">2</span>
            <p>Os jogadores devem fazer perguntas que só podem ser respondidas com <strong>SIM</strong>, <strong>NÃO</strong> ou <strong>IRRELEVANTE</strong>.</p>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center font-bold text-xs">3</span>
            <p>O objetivo é reconstruir os eventos que levaram ao mistério usando apenas a lógica.</p>
          </li>
        </ul>
      </div>

      <div className="bg-[var(--bg-primary)] p-8 rounded-2xl border border-[var(--border-color)] shadow-sm">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Printer className="text-[var(--accent-color)]" /> Dicas de Preparação
        </h3>
        <ul className="space-y-4 text-[var(--text-secondary)] text-sm">
          <li className="flex gap-3">
            <CheckCircle2 className="text-green-500 flex-shrink-0" size={18} />
            <p><strong>PDF:</strong> Ao clicar em imprimir, escolha "Salvar como PDF" no destino para baixar o arquivo.</p>
          </li>
          <li className="flex gap-3">
            <CheckCircle2 className="text-green-500 flex-shrink-0" size={18} />
            <p><strong>Papel:</strong> Use papel de gramatura maior (180g ou mais) se quiser cartões mais rígidos.</p>
          </li>
          <li className="flex gap-3">
            <CheckCircle2 className="text-green-500 flex-shrink-0" size={18} />
            <p><strong>Corte:</strong> Siga as linhas pontilhadas. O layout é feito para você dobrar ao meio ou colar frente e verso.</p>
          </li>
        </ul>
      </div>
    </div>
  );
}

// --- AI SETUP ---
let genAIInstance: any = null;

const getGenAI = () => {
  if (!genAIInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return null;
    genAIInstance = new GoogleGenAI({ apiKey: key });
  }
  return genAIInstance;
};

// --- MAIN APP ---
export default function App() {
  const printRef = useRef<HTMLDivElement>(null);
  const [activeStories, setActiveStories] = useState<Story[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>('all');
  const [quantity, setQuantity] = useState<number>(5);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [colors, setColors] = useState<ColorScheme>(PRESETS['Padrão']);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Load colors from localStorage
  useEffect(() => {
    const savedColors = localStorage.getItem('colorScheme');
    if (savedColors) {
      try {
        const parsed = JSON.parse(savedColors);
        setColors(parsed);
      } catch (e) {
        console.error("Failed to load colors", e);
      }
    }
  }, []);

  // Sync state to CSS variables and localStorage
  useEffect(() => {
    Object.entries(colors).forEach(([key, value]) => {
      if (typeof value === 'string') {
        document.documentElement.style.setProperty(key, value);
      }
    });
    localStorage.setItem('colorScheme', JSON.stringify(colors));
  }, [colors]);

  const handleGenerate = () => {
    if (quantity < 1 || quantity > 20) {
      alert("Digite um número entre 1 e 20");
      return;
    }

    let pool = [...STORY_DATABASE];
    if (difficulty !== 'all') {
      pool = pool.filter(s => s.difficulty === difficulty);
    }

    // Shuffle
    const shuffled = pool.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, quantity);
    
    setActiveStories(selected);
    setHasGenerated(true);
    
    // Scroll to results
    setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const generateWithAI = async () => {
    const ai = getGenAI();
    if (!ai) {
      alert("Chave API não configurada no ambiente.");
      return;
    }

    setIsGeneratingAI(true);
    try {
      const prompt = `Gere ${quantity} novas histórias de mistério no estilo "Black Stories" em Português.
      Cada história deve ter um título curto, um mistério (o que aconteceu) e uma solução (o segredo por trás).
      As histórias devem ser do nível de dificuldade: ${difficulty === 'all' ? 'variados' : difficulty}.
      Retorne APENAS um JSON válido seguindo este formato de array:
      [
        {
          "title": "Título",
          "mystery": "O mistério...",
          "solution": "A solução...",
          "difficulty": "easy" | "medium" | "hard",
          "icon": "vários nomes de ícones como car, phone, clock, plane, gift, book, door, skull, anchor"
        }
      ]`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const text = response.text;
      const cleanJson = text.replace(/```json|```/g, "").trim();
      const generated = JSON.parse(cleanJson);
      
      const storiesWithId = generated.map((s: any, i: number) => ({
        ...s,
        id: Date.now() + i,
        icon: s.icon || 'skull'
      }));

      setActiveStories(storiesWithId);
      setHasGenerated(true);
      
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error("AI Generation failed", error);
      alert("Falha ao gerar histórias com IA. Tente novamente.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;

    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('black-stories-cards.pdf');
    } catch (error) {
      console.error("PDF generation failed", error);
      alert("Erro ao gerar PDF. Tente usar a função de imprimir do navegador.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setHasGenerated(false);
    setActiveStories([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateColor = (key: string, value: string) => {
    // Basic Hex Validation
    if (value.startsWith('#') && !/^#[0-9A-Fa-f]{6}$/i.test(value)) {
      // Just keep it as state, browser will handle fallback or we can add strictness
    }
    setColors(prev => ({ ...prev, [key]: value }));
  };

  const exportColors = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(colors, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "color-scheme.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="min-h-screen transition-colors duration-300 pb-20">
      {/* HEADER - Hidden on print */}
      <header className="print:hidden border-b border-[var(--border-color)] py-8 px-6 bg-[var(--bg-primary)]">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold tracking-tighter text-[var(--text-primary)] mb-2">
            Gerador de Cartões Black Stories
          </h1>
          <p className="text-[var(--text-secondary)] text-lg">
            Crie seus próprios mistérios para resolver
          </p>
          <div className="mt-4 inline-block px-3 py-1 bg-[var(--bg-secondary)] text-[var(--text-tertiary)] text-xs font-semibold rounded-full border border-[var(--border-color)]">
            LAYOUT OTIMIZADO PARA IMPRESSÃO DUPLA-FACE COM ECONOMIA DE TINTA
          </div>
        </div>
      </header>

      {/* CONTROLS - Hidden on print */}
      <main className="print:hidden max-w-4xl mx-auto p-6">
        <section className="bg-[var(--bg-secondary)] rounded-2xl p-8 border border-[var(--border-color)] shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="flex flex-col gap-2">
              <label className="text-[var(--text-primary)] font-bold text-sm uppercase tracking-wider">
                Nível de Dificuldade
              </label>
              <select 
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-secondary)] text-[var(--text-primary)] p-3 rounded-lg outline-none focus:ring-2 focus:ring-[var(--accent-color)] transition-all"
              >
                <option value="all">Todos os Níveis</option>
                <option value="easy">Fácil</option>
                <option value="medium">Médio</option>
                <option value="hard">Difícil</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[var(--text-primary)] font-bold text-sm uppercase tracking-wider">
                Quantidade de Cartões
              </label>
              <input 
                type="number"
                min="1"
                max="20"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-secondary)] text-[var(--text-primary)] p-3 rounded-lg outline-none focus:ring-2 focus:ring-[var(--accent-color)] transition-all"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={handleGenerate}
              className="flex-1 min-w-[150px] bg-[var(--bg-primary)] text-[var(--button-bg)] border-2 border-[var(--button-bg)] font-bold py-4 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Sorteio Manual
            </button>
            
            <button 
              onClick={generateWithAI}
              disabled={isGeneratingAI}
              className="flex-1 min-w-[150px] bg-[var(--button-bg)] text-[var(--button-text)] font-bold py-4 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGeneratingAI ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              Gerar com IA
            </button>

            {hasGenerated && (
              <button 
                onClick={handleDownloadPDF}
                className="bg-[var(--bg-primary)] text-[var(--button-bg)] border-2 border-[var(--button-bg)] font-bold py-4 px-8 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Download size={20} />
                Baixar PDF
              </button>
            )}
          </div>
        </section>

        {!hasGenerated && <GameRules />}

        {/* RESULTS PREVIEW */}
        <div id="results" className="mt-12">
          <AnimatePresence>
            {hasGenerated && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-12"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-secondary)] pb-4">
                  <h2 className="text-2xl font-bold text-[var(--text-primary)]">Prévia da Impressão</h2>
                  <button 
                    onClick={handleReset}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 text-sm font-medium"
                  >
                    <RefreshCcw size={16} /> ↺ Novo Sorteio
                  </button>
                </div>

                <div ref={printRef} className="flex flex-col gap-8 bg-white p-4 rounded-lg">
                  {activeStories.map((story) => (
                    <div key={story.id} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <CardFront story={story} />
                      <CardBack story={story} />
                    </div>
                  ))}
                </div>

                <div className="flex justify-center pt-8">
                  <button 
                    onClick={handlePrint}
                    className="bg-[var(--button-bg)] text-[var(--button-text)] font-bold py-5 px-12 rounded-full hover:scale-110 active:scale-90 transition-all shadow-xl flex items-center gap-3 text-xl"
                  >
                    <Printer size={28} />
                    🖨️ Imprimir via Navegador
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* PRINT VERSION - ONLY VISIBLE ON PRINT */}
      <div className="hidden print:block w-full">
        <div className="flex flex-col gap-1 print:gap-0">
          {activeStories.map((story, i) => (
            <div key={story.id} className={`grid grid-cols-2 w-full border-b border-transparent ${i % 2 === 1 ? 'page-break-after' : ''}`}>
               <CardFront story={story} isPrint />
               <CardBack story={story} isPrint />
               {/* Force page break every 2 pairs (4 cards total, 2 on each side of page center theoretically) */}
               {/* But actually standard requested layout is side-by-side front/back pairs */}
            </div>
          ))}
        </div>
      </div>

      {/* COLOR PANEL BUTTON */}
      <button 
        onClick={() => setIsSidebarOpen(true)}
        className="print:hidden fixed bottom-6 right-6 w-16 h-16 bg-[var(--button-bg)] text-[var(--button-text)] rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 border-2 border-[var(--bg-primary)]"
        title="Customizar Cores"
      >
        <Palette size={28} />
      </button>

      {/* COLOR PANEL SIDEBAR */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black z-50"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full sm:w-[380px] bg-[var(--bg-secondary)] shadow-2xl z-50 overflow-y-auto border-l border-[var(--border-color)]"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold flex items-center gap-2 text-[var(--text-primary)]">
                    <Palette size={24} /> Painel de Cores
                  </h3>
                  <button 
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-2 hover:bg-[var(--border-color)] rounded-full text-[var(--text-primary)]"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Presets */}
                <div className="mb-8">
                  <label className="text-[var(--text-primary)] font-bold text-xs uppercase tracking-widest mb-4 block">
                    Paletas Pré-definidas
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.keys(PRESETS).map(name => (
                      <button 
                        key={name}
                        onClick={() => setColors(PRESETS[name])}
                        className={`text-xs font-semibold py-2 px-3 rounded-lg border transition-all truncate
                          ${JSON.stringify(colors) === JSON.stringify(PRESETS[name]) 
                            ? 'bg-[var(--accent-color)] text-[var(--bg-primary)] border-transparent' 
                            : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border-[var(--border-secondary)] hover:border-[var(--accent-color)]'
                          }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Variables */}
                <div className="space-y-6">
                  {Object.entries({
                    "Fundo Principal": "--bg-primary",
                    "Fundo Secundário": "--bg-secondary",
                    "Texto Principal": "--text-primary",
                    "Texto Secundário": "--text-secondary",
                    "Texto Terceário": "--text-tertiary",
                    "Borda Principal": "--border-color",
                    "Borda Secundária": "--border-secondary",
                    "Borda Cartão": "--card-border",
                    "Traço Ícone": "--icon-stroke",
                    "Borda Badge": "--badge-border",
                    "Destaque": "--accent-color",
                    "Fundo Botão": "--button-bg",
                    "Texto Botão": "--button-text",
                    "Hover Botão": "--button-hover"
                  }).map(([label, key]) => (
                    <div key={key} className="flex flex-col gap-1">
                      <span className="text-[var(--text-secondary)] text-[10px] font-bold uppercase">{label}</span>
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={colors[key] || '#000000'} 
                          onChange={(e) => updateColor(key, e.target.value)}
                          className="w-10 h-10 border-none bg-transparent cursor-pointer rounded overflow-hidden"
                        />
                        <input 
                          type="text" 
                          value={colors[key] || '#000000'} 
                          onChange={(e) => updateColor(key, e.target.value)}
                          className="flex-1 bg-[var(--bg-primary)] border border-[var(--border-secondary)] text-[var(--text-primary)] p-2 rounded text-xs font-mono outline-none focus:border-[var(--accent-color)]"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-10 flex gap-2 pt-6 border-t border-[var(--border-color)]">
                  <button 
                    onClick={() => setColors(PRESETS['Padrão'])}
                    className="flex-1 py-3 text-xs font-bold uppercase bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-secondary)] rounded-lg hover:bg-[var(--border-color)] transition-all"
                  >
                    Resetar
                  </button>
                  <button 
                    onClick={exportColors}
                    className="flex-1 py-3 text-xs font-bold uppercase bg-[var(--button-bg)] text-[var(--button-text)] rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all"
                  >
                    <Download size={14} /> Exportar
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        @media print {
          .page-break-after {
             page-break-after: always;
          }
          body {
            background-color: white !important;
          }
        }
      `}</style>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function CardFront({ story, isPrint = false }: { story: Story, isPrint?: boolean }) {
  return (
    <div className={`
      relative min-h-[280px] p-[20px] bg-white border-[0.5pt] border-dashed border-[var(--card-border)] flex flex-col
      ${!isPrint ? 'shadow-sm rounded-sm' : ''}
    `}>
      <div className="border-b border-[var(--border-color)] pb-2 mb-4">
        <h3 className="text-[18px] font-bold text-black uppercase tracking-tight leading-tight">
          {story.title}
        </h3>
      </div>
      
      <div className="flex-1 italic text-[13px] text-black pr-2 mb-4 leading-relaxed">
        "{story.mystery}"
      </div>
      
      <div className="flex justify-center items-center py-6">
        <div className="w-[60px] h-[60px] flex items-center justify-center text-[var(--icon-stroke)]">
          <CardIcon name={story.icon} className="w-full h-full" />
        </div>
      </div>
      
      <DifficultyBadge difficulty={story.difficulty} />
    </div>
  );
}

function CardBack({ story, isPrint = false }: { story: Story, isPrint?: boolean }) {
  return (
    <div className={`
      relative min-h-[280px] p-[20px] bg-white border-[0.5pt] border-dashed border-[var(--card-border)] flex flex-col
      ${!isPrint ? 'shadow-sm rounded-sm' : ''}
    `}>
      <div className="border-b border-[var(--border-color)] pb-2 mb-4">
        <h3 className="text-[18px] font-bold text-black uppercase tracking-tight leading-tight">
          {story.title}
        </h3>
        <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase block">Solução</span>
      </div>
      
      <div className="flex-1 text-[13px] text-black leading-relaxed">
        {story.solution}
      </div>
      
      <div className="mt-4 flex justify-start items-center opacity-10">
        <div className="w-[40px] h-[40px]">
          <CardIcon name={story.icon} className="w-full h-full text-black" />
        </div>
      </div>
      
      <DifficultyBadge difficulty={story.difficulty} />
    </div>
  );
}

function DifficultyBadge({ difficulty }: { difficulty: Story['difficulty'] }) {
  const styles = {
    easy: "bg-gray-100 border-gray-300 text-gray-600",
    medium: "bg-gray-800 border-gray-900 text-white",
    hard: "bg-black border-black text-white"
  };

  const labels = {
    easy: "FÁCIL",
    medium: "MÉDIO",
    hard: "DIFÍCIL"
  };

  return (
    <div className={`absolute bottom-4 right-4 text-[10px] font-bold px-2 py-1 border rounded uppercase tracking-wider ${styles[difficulty]}`}>
      {labels[difficulty]}
    </div>
  );
}

