
import { Axis, Style } from './types.ts';

export const INITIAL_AXES: Axis[] = [
  {
    id: "axis-elements",
    name: "Детализация",
    description: "Количество мелких элементов и проработка деталей (0 = минимализм, 10 = сверхдетализация)."
  },
  {
    id: "axis-colors-count",
    name: "Количество цветов",
    description: "Разнообразие цветовой палитры (0 = монохром, 10 = весь спектр)."
  },
  {
    id: "axis-saturation",
    name: "Насыщенность",
    description: "Интенсивность и чистота цвета (0 = серые/блеклые, 10 = неоновые/кислотные)."
  },
  {
    id: "axis-lighting",
    name: "Освещение",
    description: "Уровень и сложность освещения сцены (0 = тьма/силуэты, 10 = яркий свет/пересвет)."
  },
  {
    id: "axis-texture",
    name: "Физический рельеф",
    description: "Тактильная фактура поверхности носителя. 0 = гладкое (экран, фото), 10 = высокий рельеф (импасто, лепка, тиснение)."
  },
  {
    id: "axis-historical",
    name: "Историчность",
    description: "Временная привязка стиля (0 = футуризм/sci-fi, 10 = древность/архаика)."
  },
  {
    id: "axis-abstract",
    name: "Реалистичность",
    description: "Степень подобия физическому миру (0 = полная абстракция, 10 = фотореализм)."
  },
  {
    id: "axis-simplicity",
    name: "Сложность форм",
    description: "Геометрическая сложность объектов (0 = примитивы/баухауз, 10 = барокко/фракталы)."
  }
];

export const INITIAL_STYLES: Style[] = [
  {
    id: "style-1",
    name: "ASCII-арт",
    description: "Изображение из текстовых символов. Визуально шумно, но физически плоско (текст на экране).",
    parameters: {
      "axis-elements": { min: 4, max: 7 },
      "axis-colors-count": { min: 0, max: 2 },
      "axis-saturation": { min: 0, max: 4 },
      "axis-lighting": { min: 2, max: 8 },
      "axis-texture": { min: 0, max: 0 },
      "axis-historical": { min: 1, max: 3 },
      "axis-abstract": { min: 2, max: 5 },
      "axis-simplicity": { min: 2, max: 5 }
    },
    color: "#3E73DD",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-2",
    name: "CRT/Сканлайн",
    description: "Эстетика старых мониторов, искажения, люминофор.",
    parameters: {
      "axis-elements": { min: 4, max: 7 },
      "axis-colors-count": { min: 2, max: 7 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 2, max: 4 },
      "axis-abstract": { min: 5, max: 7 },
      "axis-simplicity": { min: 2, max: 6 }
    },
    color: "#7802C5",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-3",
    name: "Claymation (Пластилин)",
    description: "Пластилиновая анимация. Высочайший физический рельеф.",
    parameters: {
      "axis-elements": { min: 3, max: 6 },
      "axis-colors-count": { min: 4, max: 9 },
      "axis-saturation": { min: 4, max: 8 },
      "axis-lighting": { min: 4, max: 8 },
      "axis-texture": { min: 9, max: 10 },
      "axis-historical": { min: 4, max: 6 },
      "axis-abstract": { min: 7, max: 9 },
      "axis-simplicity": { min: 2, max: 5 }
    },
    color: "#0000D2",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-4",
    name: "NPR/Cel-shading",
    description: "Имитация рисованной графики, плоская заливка.",
    parameters: {
      "axis-elements": { min: 2, max: 5 },
      "axis-colors-count": { min: 3, max: 8 },
      "axis-saturation": { min: 5, max: 9 },
      "axis-lighting": { min: 3, max: 8 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 1, max: 4 }
    },
    color: "#92DC15",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-5",
    name: "Авангард",
    description: "Экспериментальное искусство, новые формы.",
    parameters: {
      "axis-elements": { min: 2, max: 8 },
      "axis-colors-count": { min: 2, max: 10 },
      "axis-saturation": { min: 3, max: 8 },
      "axis-lighting": { min: 2, max: 9 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 4, max: 7 },
      "axis-abstract": { min: 0, max: 4 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#5F50CE",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-6",
    name: "Арт-брут",
    description: "Грубое, необработанное искусство.",
    parameters: {
      "axis-elements": { min: 3, max: 7 },
      "axis-colors-count": { min: 3, max: 8 },
      "axis-saturation": { min: 2, max: 7 },
      "axis-lighting": { min: 2, max: 8 },
      "axis-texture": { min: 5, max: 9 },
      "axis-historical": { min: 3, max: 6 },
      "axis-abstract": { min: 2, max: 5 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#2F384C",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-7",
    name: "Ар-нуво",
    description: "Плавные природные линии, растительные орнаменты.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 5, max: 8 },
      "axis-saturation": { min: 3, max: 7 },
      "axis-lighting": { min: 5, max: 8 },
      "axis-texture": { min: 2, max: 5 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 5, max: 7 },
      "axis-simplicity": { min: 6, max: 9 }
    },
    color: "#410676",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-8",
    name: "Ар-деко",
    description: "Геометрическая роскошь, строгие линии.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 5, max: 8 },
      "axis-saturation": { min: 5, max: 8 },
      "axis-lighting": { min: 6, max: 9 },
      "axis-texture": { min: 2, max: 5 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 4, max: 7 }
    },
    color: "#6FF7AA",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-9",
    name: "Барокко",
    description: "Драматизм, пышность, обилие деталей.",
    parameters: {
      "axis-elements": { min: 8, max: 10 },
      "axis-colors-count": { min: 6, max: 10 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 2, max: 8 },
      "axis-texture": { min: 5, max: 8 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 8, max: 10 },
      "axis-simplicity": { min: 8, max: 10 }
    },
    color: "#CC9F96",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-10",
    name: "Баухауз",
    description: "Функционализм, геометрические примитивы.",
    parameters: {
      "axis-elements": { min: 1, max: 3 },
      "axis-colors-count": { min: 2, max: 4 },
      "axis-saturation": { min: 7, max: 9 },
      "axis-lighting": { min: 5, max: 8 },
      "axis-texture": { min: 1, max: 3 },
      "axis-historical": { min: 6, max: 8 },
      "axis-abstract": { min: 1, max: 3 },
      "axis-simplicity": { min: 0, max: 3 }
    },
    color: "#648E18",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-11",
    name: "Брутализм",
    description: "Массивные формы, бетон, монохром.",
    parameters: {
      "axis-elements": { min: 1, max: 4 },
      "axis-colors-count": { min: 0, max: 2 },
      "axis-saturation": { min: 0, max: 2 },
      "axis-lighting": { min: 3, max: 7 },
      "axis-texture": { min: 6, max: 9 },
      "axis-historical": { min: 5, max: 7 },
      "axis-abstract": { min: 5, max: 7 },
      "axis-simplicity": { min: 1, max: 4 }
    },
    color: "#A9C0CF",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-12",
    name: "Вапорвейв",
    description: "Ностальгия по 90-м, античные статуи, глитч.",
    parameters: {
      "axis-elements": { min: 3, max: 7 },
      "axis-colors-count": { min: 4, max: 7 },
      "axis-saturation": { min: 4, max: 9 },
      "axis-lighting": { min: 4, max: 7 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 2, max: 4 },
      "axis-abstract": { min: 2, max: 6 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#F547AE",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-13",
    name: "Витраж",
    description: "Цветное стекло, контурная обводка, свет насквозь.",
    parameters: {
      "axis-elements": { min: 3, max: 6 },
      "axis-colors-count": { min: 3, max: 9 },
      "axis-saturation": { min: 8, max: 10 },
      "axis-lighting": { min: 7, max: 10 },
      "axis-texture": { min: 4, max: 7 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#6AA6E1",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-14",
    name: "Воксел-арт",
    description: "3D-пиксели (кубики). Цифровая имитация.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 4, max: 8 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 2, max: 5 }
    },
    color: "#C6CD86",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-15",
    name: "Гиперреализм",
    description: "Фотографическая точность. Гладкая поверхность фото.",
    parameters: {
      "axis-elements": { min: 9, max: 10 },
      "axis-colors-count": { min: 8, max: 10 },
      "axis-saturation": { min: 4, max: 8 },
      "axis-lighting": { min: 1, max: 9 },
      "axis-texture": { min: 1, max: 2 },
      "axis-historical": { min: 2, max: 5 },
      "axis-abstract": { min: 9, max: 10 },
      "axis-simplicity": { min: 8, max: 10 }
    },
    color: "#73E274",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-16",
    name: "Глитч-Арт",
    description: "Цифровые ошибки, сжатие, артефакты.",
    parameters: {
      "axis-elements": { min: 4, max: 9 },
      "axis-colors-count": { min: 1, max: 10 },
      "axis-saturation": { min: 7, max: 10 },
      "axis-lighting": { min: 4, max: 8 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 0, max: 4 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#DD8630",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-17",
    name: "Готика",
    description: "Стрельчатые арки, мрачность, вертикальность.",
    parameters: {
      "axis-elements": { min: 7, max: 10 },
      "axis-colors-count": { min: 3, max: 7 },
      "axis-saturation": { min: 3, max: 7 },
      "axis-lighting": { min: 1, max: 6 },
      "axis-texture": { min: 6, max: 9 },
      "axis-historical": { min: 9, max: 10 },
      "axis-abstract": { min: 6, max: 8 },
      "axis-simplicity": { min: 7, max: 10 }
    },
    color: "#CA0CAC",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-18",
    name: "Гравюра",
    description: "Штриховка, печать, оттиск.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 0, max: 2 },
      "axis-saturation": { min: 0, max: 2 },
      "axis-lighting": { min: 2, max: 7 },
      "axis-texture": { min: 4, max: 7 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 6, max: 8 },
      "axis-simplicity": { min: 5, max: 9 }
    },
    color: "#2E1332",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-19",
    name: "Гранж",
    description: "Грязь, потертости, небрежность.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 2, max: 5 },
      "axis-saturation": { min: 2, max: 5 },
      "axis-lighting": { min: 2, max: 6 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 1, max: 3 },
      "axis-abstract": { min: 6, max: 9 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#0C2ADA",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-20",
    name: "Дадаизм",
    description: "Абсурд, коллаж, анти-искусство.",
    parameters: {
      "axis-elements": { min: 2, max: 8 },
      "axis-colors-count": { min: 2, max: 9 },
      "axis-saturation": { min: 3, max: 7 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 4, max: 8 },
      "axis-historical": { min: 6, max: 8 },
      "axis-abstract": { min: 1, max: 5 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#56DB08",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-21",
    name: "Датамош",
    description: "Артефакты сжатия видео, размазывание пикселей.",
    parameters: {
      "axis-elements": { min: 4, max: 9 },
      "axis-colors-count": { min: 1, max: 10 },
      "axis-saturation": { min: 7, max: 10 },
      "axis-lighting": { min: 3, max: 8 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 0, max: 1 },
      "axis-abstract": { min: 0, max: 4 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#A117AE",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-22",
    name: "Деконструктивизм",
    description: "Нарушение симметрии, искаженные формы.",
    parameters: {
      "axis-elements": { min: 3, max: 8 },
      "axis-colors-count": { min: 3, max: 7 },
      "axis-saturation": { min: 1, max: 4 },
      "axis-lighting": { min: 2, max: 8 },
      "axis-texture": { min: 5, max: 8 },
      "axis-historical": { min: 3, max: 5 },
      "axis-abstract": { min: 2, max: 6 },
      "axis-simplicity": { min: 7, max: 10 }
    },
    color: "#84EAFB",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-23",
    name: "Дизельпанк",
    description: "Эстетика 20-50х, двигатели, сталь, дым.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 3, max: 6 },
      "axis-saturation": { min: 3, max: 6 },
      "axis-lighting": { min: 3, max: 7 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 5, max: 7 },
      "axis-abstract": { min: 7, max: 9 },
      "axis-simplicity": { min: 6, max: 9 }
    },
    color: "#6F254F",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-24",
    name: "Дримкор",
    description: "Сюрреалистичные сны, лиминальные пространства.",
    parameters: {
      "axis-elements": { min: 3, max: 6 },
      "axis-colors-count": { min: 4, max: 7 },
      "axis-saturation": { min: 2, max: 6 },
      "axis-lighting": { min: 4, max: 7 },
      "axis-texture": { min: 0, max: 2 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 2, max: 6 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#12DC2A",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-25",
    name: "Живопись маслом",
    description: "Традиционная живопись. Виден физический мазок кисти.",
    parameters: {
      "axis-elements": { min: 5, max: 8 },
      "axis-colors-count": { min: 6, max: 10 },
      "axis-saturation": { min: 5, max: 9 },
      "axis-lighting": { min: 2, max: 9 },
      "axis-texture": { min: 7, max: 9 },
      "axis-historical": { min: 7, max: 10 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 5, max: 8 }
    },
    color: "#86CBBC",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-26",
    name: "Изометрия",
    description: "Техническая или игровая графика без перспективы.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 4, max: 8 },
      "axis-saturation": { min: 5, max: 8 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 1, max: 3 },
      "axis-abstract": { min: 4, max: 6 },
      "axis-simplicity": { min: 3, max: 6 }
    },
    color: "#032B70",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-27",
    name: "Акварель",
    description: "Прозрачность, потеки, текстура бумаги.",
    parameters: {
      "axis-elements": { min: 3, max: 6 },
      "axis-colors-count": { min: 5, max: 9 },
      "axis-saturation": { min: 3, max: 7 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 3, max: 5 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 3, max: 6 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#42A81B",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-28",
    name: "Гуашь",
    description: "Плотная, матовая краска, перекрытия.",
    parameters: {
      "axis-elements": { min: 3, max: 7 },
      "axis-colors-count": { min: 5, max: 9 },
      "axis-saturation": { min: 5, max: 8 },
      "axis-lighting": { min: 4, max: 8 },
      "axis-texture": { min: 4, max: 6 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 3, max: 7 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#22C327",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-29",
    name: "Импрессионизм",
    description: "Свет, мазки, впечатление, отсутствие четких контуров.",
    parameters: {
      "axis-elements": { min: 4, max: 7 },
      "axis-colors-count": { min: 7, max: 10 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 7, max: 10 },
      "axis-texture": { min: 7, max: 9 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 5, max: 8 }
    },
    color: "#B01471",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-30",
    name: "Инфракрасная съёмка",
    description: "Сюрреалистичные цвета природы, фото.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 1, max: 4 },
      "axis-saturation": { min: 4, max: 8 },
      "axis-lighting": { min: 4, max: 9 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 2, max: 4 },
      "axis-abstract": { min: 8, max: 10 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#71F235",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-31",
    name: "Исламская геометрия",
    description: "Сложные геометрические паттерны, арабески.",
    parameters: {
      "axis-elements": { min: 8, max: 10 },
      "axis-colors-count": { min: 2, max: 7 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 5, max: 8 },
      "axis-texture": { min: 4, max: 7 },
      "axis-historical": { min: 9, max: 10 },
      "axis-abstract": { min: 0, max: 2 },
      "axis-simplicity": { min: 8, max: 10 }
    },
    color: "#73B307",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-32",
    name: "Киберпанк",
    description: "High Tech, Low Life. Неон, хром, ночь.",
    parameters: {
      "axis-elements": { min: 7, max: 10 },
      "axis-colors-count": { min: 4, max: 8 },
      "axis-saturation": { min: 8, max: 10 },
      "axis-lighting": { min: 1, max: 8 },
      "axis-texture": { min: 1, max: 4 },
      "axis-historical": { min: 0, max: 1 },
      "axis-abstract": { min: 7, max: 9 },
      "axis-simplicity": { min: 7, max: 10 }
    },
    color: "#947416",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-33",
    name: "Клуазоне",
    description: "Перегородчатая эмаль, металлические контуры.",
    parameters: {
      "axis-elements": { min: 7, max: 9 },
      "axis-colors-count": { min: 5, max: 9 },
      "axis-saturation": { min: 7, max: 10 },
      "axis-lighting": { min: 6, max: 9 },
      "axis-texture": { min: 7, max: 9 },
      "axis-historical": { min: 9, max: 10 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 6, max: 9 }
    },
    color: "#7B72B5",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-34",
    name: "Коллаж",
    description: "Совмещение разнородных элементов, бумага.",
    parameters: {
      "axis-elements": { min: 5, max: 10 },
      "axis-colors-count": { min: 2, max: 10 },
      "axis-saturation": { min: 2, max: 9 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 5, max: 8 },
      "axis-historical": { min: 4, max: 7 },
      "axis-abstract": { min: 1, max: 8 },
      "axis-simplicity": { min: 3, max: 8 }
    },
    color: "#C4A9AA",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-35",
    name: "Комик",
    description: "Контуры, плоский цвет, динамика.",
    parameters: {
      "axis-elements": { min: 3, max: 8 },
      "axis-colors-count": { min: 4, max: 9 },
      "axis-saturation": { min: 7, max: 9 },
      "axis-lighting": { min: 2, max: 9 },
      "axis-texture": { min: 1, max: 3 },
      "axis-historical": { min: 3, max: 6 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#2DABED",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-36",
    name: "Кракелюр",
    description: "Трещины красочного слоя, старина.",
    parameters: {
      "axis-elements": { min: 5, max: 8 },
      "axis-colors-count": { min: 0, max: 10 },
      "axis-saturation": { min: 4, max: 7 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 7, max: 9 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 8, max: 9 },
      "axis-simplicity": { min: 5, max: 9 }
    },
    color: "#B5FEBC",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-37",
    name: "Кубизм",
    description: "Геометризация, дробление форм.",
    parameters: {
      "axis-elements": { min: 3, max: 7 },
      "axis-colors-count": { min: 1, max: 7 },
      "axis-saturation": { min: 2, max: 5 },
      "axis-lighting": { min: 2, max: 8 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 1, max: 4 },
      "axis-simplicity": { min: 7, max: 9 }
    },
    color: "#D2705B",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-38",
    name: "Лоу-поли",
    description: "Низкополигональная 3D графика, рубленые формы.",
    parameters: {
      "axis-elements": { min: 0, max: 3 },
      "axis-colors-count": { min: 3, max: 7 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 4, max: 8 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 1, max: 4 }
    },
    color: "#69ED2A",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-39",
    name: "Люминесцентный",
    description: "Светящиеся краски, UV-эффект.",
    parameters: {
      "axis-elements": { min: 3, max: 6 },
      "axis-colors-count": { min: 3, max: 7 },
      "axis-saturation": { min: 9, max: 10 },
      "axis-lighting": { min: 9, max: 10 },
      "axis-texture": { min: 0, max: 2 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 6, max: 9 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#02BD77",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-40",
    name: "Необарокко",
    description: "Современное переосмысление барокко, избыточность.",
    parameters: {
      "axis-elements": { min: 7, max: 9 },
      "axis-colors-count": { min: 6, max: 10 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 1, max: 9 },
      "axis-texture": { min: 4, max: 7 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 8, max: 10 },
      "axis-simplicity": { min: 8, max: 10 }
    },
    color: "#A391A1",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-41",
    name: "Неон-арт",
    description: "Газоразрядные трубки, свет во тьме.",
    parameters: {
      "axis-elements": { min: 2, max: 5 },
      "axis-colors-count": { min: 2, max: 6 },
      "axis-saturation": { min: 9, max: 10 },
      "axis-lighting": { min: 9, max: 10 },
      "axis-texture": { min: 2, max: 5 },
      "axis-historical": { min: 2, max: 4 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#FA6CEF",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-42",
    name: "Неопластицизм",
    description: "Пит Мондриан. Сетка, основные цвета.",
    parameters: {
      "axis-elements": { min: 0, max: 2 },
      "axis-colors-count": { min: 1, max: 3 },
      "axis-saturation": { min: 8, max: 10 },
      "axis-lighting": { min: 7, max: 9 },
      "axis-texture": { min: 1, max: 3 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 0, max: 1 },
      "axis-simplicity": { min: 0, max: 2 }
    },
    color: "#A8DD6D",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-43",
    name: "Неореализм",
    description: "Киноэстетика, жизнь как она есть.",
    parameters: {
      "axis-elements": { min: 4, max: 7 },
      "axis-colors-count": { min: 4, max: 8 },
      "axis-saturation": { min: 1, max: 4 },
      "axis-lighting": { min: 2, max: 8 },
      "axis-texture": { min: 0, max: 2 },
      "axis-historical": { min: 5, max: 7 },
      "axis-abstract": { min: 9, max: 10 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#56500C",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-44",
    name: "Нихонга",
    description: "Японская живопись минеральными красками.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 5, max: 8 },
      "axis-saturation": { min: 4, max: 7 },
      "axis-lighting": { min: 5, max: 8 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 5, max: 8 }
    },
    color: "#1BCF21",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-45",
    name: "Персидская миниатюра",
    description: "Детализация, отсутствие теней, яркие цвета.",
    parameters: {
      "axis-elements": { min: 8, max: 10 },
      "axis-colors-count": { min: 7, max: 10 },
      "axis-saturation": { min: 7, max: 10 },
      "axis-lighting": { min: 7, max: 9 },
      "axis-texture": { min: 2, max: 4 },
      "axis-historical": { min: 9, max: 10 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 7, max: 10 }
    },
    color: "#1AC51D",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-46",
    name: "Петриковская роспись",
    description: "Украинская декоративная роспись, цветочные мотивы.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 6, max: 9 },
      "axis-saturation": { min: 8, max: 10 },
      "axis-lighting": { min: 8, max: 10 },
      "axis-texture": { min: 3, max: 5 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 6, max: 9 }
    },
    color: "#54EF73",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-47",
    name: "Пиксель-арт",
    description: "Растровая графика низкого разрешения. Абсолютно плоская.",
    parameters: {
      "axis-elements": { min: 3, max: 9 },
      "axis-colors-count": { min: 2, max: 8 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 3, max: 8 },
      "axis-texture": { min: 0, max: 0 },
      "axis-historical": { min: 1, max: 3 },
      "axis-abstract": { min: 3, max: 6 },
      "axis-simplicity": { min: 2, max: 6 }
    },
    color: "#BDC10E",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-48",
    name: "Пластик-арт",
    description: "Эстетика пластика, глянца, искусственности.",
    parameters: {
      "axis-elements": { min: 2, max: 6 },
      "axis-colors-count": { min: 2, max: 8 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 4, max: 7 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 3, max: 7 },
      "axis-simplicity": { min: 2, max: 6 }
    },
    color: "#DC289A",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-49",
    name: "Поп-арт",
    description: "Яркие цвета, комиксная стилистика, трафарет.",
    parameters: {
      "axis-elements": { min: 3, max: 7 },
      "axis-colors-count": { min: 4, max: 9 },
      "axis-saturation": { min: 8, max: 10 },
      "axis-lighting": { min: 6, max: 9 },
      "axis-texture": { min: 1, max: 3 },
      "axis-historical": { min: 5, max: 7 },
      "axis-abstract": { min: 4, max: 6 },
      "axis-simplicity": { min: 4, max: 6 }
    },
    color: "#302734",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-50",
    name: "Постмодернизм",
    description: "Ирония, смешение стилей.",
    parameters: {
      "axis-elements": { min: 2, max: 8 },
      "axis-colors-count": { min: 2, max: 10 },
      "axis-saturation": { min: 3, max: 9 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 2, max: 7 },
      "axis-historical": { min: 4, max: 7 },
      "axis-abstract": { min: 0, max: 10 },
      "axis-simplicity": { min: 3, max: 8 }
    },
    color: "#A32F3F",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-51",
    name: "Психоделика",
    description: "Искажения, яркие цвета, фракталы.",
    parameters: {
      "axis-elements": { min: 6, max: 10 },
      "axis-colors-count": { min: 7, max: 10 },
      "axis-saturation": { min: 9, max: 10 },
      "axis-lighting": { min: 6, max: 10 },
      "axis-texture": { min: 1, max: 4 },
      "axis-historical": { min: 3, max: 5 },
      "axis-abstract": { min: 1, max: 5 },
      "axis-simplicity": { min: 6, max: 9 }
    },
    color: "#971ED6",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-52",
    name: "Реализм",
    description: "Объективное отображение действительности.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 7, max: 10 },
      "axis-saturation": { min: 4, max: 8 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 4, max: 7 },
      "axis-historical": { min: 6, max: 9 },
      "axis-abstract": { min: 8, max: 10 },
      "axis-simplicity": { min: 5, max: 9 }
    },
    color: "#FB42DF",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-53",
    name: "Ренессанс",
    description: "Гармония, перспектива, сфумато.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 6, max: 9 },
      "axis-saturation": { min: 5, max: 8 },
      "axis-lighting": { min: 4, max: 9 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 9, max: 10 },
      "axis-abstract": { min: 8, max: 10 },
      "axis-simplicity": { min: 6, max: 9 }
    },
    color: "#3A2249",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-54",
    name: "Ретрофутуризм",
    description: "Будущее глазами прошлого.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 4, max: 7 },
      "axis-saturation": { min: 4, max: 8 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 1, max: 5 },
      "axis-historical": { min: 5, max: 7 },
      "axis-abstract": { min: 6, max: 9 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#20F8D8",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-55",
    name: "Русский конструктивизм",
    description: "Геометрия, фотомонтаж, красный/черный/белый.",
    parameters: {
      "axis-elements": { min: 1, max: 4 },
      "axis-colors-count": { min: 2, max: 4 },
      "axis-saturation": { min: 7, max: 9 },
      "axis-lighting": { min: 6, max: 9 },
      "axis-texture": { min: 1, max: 4 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 1, max: 5 },
      "axis-simplicity": { min: 1, max: 5 }
    },
    color: "#9E6485",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-56",
    name: "Сепия-тонирование",
    description: "Монохромная фотография с коричневым оттенком.",
    parameters: {
      "axis-elements": { min: 4, max: 7 },
      "axis-colors-count": { min: 0, max: 1 },
      "axis-saturation": { min: 0, max: 2 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 9, max: 10 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#ED191B",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-57",
    name: "Synthwave",
    description: "Ретро-футуризм 80-х, сетка, солнце, неон.",
    parameters: {
      "axis-elements": { min: 3, max: 6 },
      "axis-colors-count": { min: 4, max: 8 },
      "axis-saturation": { min: 8, max: 10 },
      "axis-lighting": { min: 4, max: 8 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 2, max: 4 },
      "axis-abstract": { min: 6, max: 8 },
      "axis-simplicity": { min: 4, max: 6 }
    },
    color: "#19F8CA",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-58",
    name: "Соларпанк",
    description: "Экологическое будущее, зелень, стекло, солнце.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 5, max: 9 },
      "axis-saturation": { min: 7, max: 9 },
      "axis-lighting": { min: 7, max: 10 },
      "axis-texture": { min: 1, max: 4 },
      "axis-historical": { min: 0, max: 1 },
      "axis-abstract": { min: 7, max: 9 },
      "axis-simplicity": { min: 4, max: 8 }
    },
    color: "#78CF18",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-59",
    name: "Стимпанк",
    description: "Паровые машины, латунь, кожа, викторианство.",
    parameters: {
      "axis-elements": { min: 7, max: 10 },
      "axis-colors-count": { min: 3, max: 6 },
      "axis-saturation": { min: 2, max: 5 },
      "axis-lighting": { min: 2, max: 7 },
      "axis-texture": { min: 4, max: 8 },
      "axis-historical": { min: 6, max: 8 },
      "axis-abstract": { min: 7, max: 9 },
      "axis-simplicity": { min: 6, max: 10 }
    },
    color: "#5AB12B",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-60",
    name: "Суми-э",
    description: "Японская живопись тушью. Минимализм.",
    parameters: {
      "axis-elements": { min: 1, max: 4 },
      "axis-colors-count": { min: 0, max: 1 },
      "axis-saturation": { min: 0, max: 1 },
      "axis-lighting": { min: 1, max: 7 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 9, max: 10 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 1, max: 4 }
    },
    color: "#903E87",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-61",
    name: "Супрематизм",
    description: "Простейшие геометрические формы (квадрат, круг).",
    parameters: {
      "axis-elements": { min: 0, max: 2 },
      "axis-colors-count": { min: 1, max: 3 },
      "axis-saturation": { min: 8, max: 10 },
      "axis-lighting": { min: 7, max: 9 },
      "axis-texture": { min: 0, max: 2 },
      "axis-historical": { min: 6, max: 8 },
      "axis-abstract": { min: 0, max: 1 },
      "axis-simplicity": { min: 0, max: 2 }
    },
    color: "#34098D",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-62",
    name: "Сюрреализм",
    description: "Совмещение сна и реальности, иррациональность.",
    parameters: {
      "axis-elements": { min: 4, max: 9 },
      "axis-colors-count": { min: 3, max: 10 },
      "axis-saturation": { min: 3, max: 9 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 2, max: 6 },
      "axis-historical": { min: 6, max: 8 },
      "axis-abstract": { min: 2, max: 7 },
      "axis-simplicity": { min: 3, max: 8 }
    },
    color: "#C0B3BC",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-63",
    name: "Терраццо",
    description: "Мозаичный пол, вкрапления камня.",
    parameters: {
      "axis-elements": { min: 5, max: 8 },
      "axis-colors-count": { min: 4, max: 8 },
      "axis-saturation": { min: 4, max: 7 },
      "axis-lighting": { min: 6, max: 9 },
      "axis-texture": { min: 4, max: 7 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 0, max: 1 },
      "axis-simplicity": { min: 2, max: 6 }
    },
    color: "#D2E76D",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-64",
    name: "Тиснение фольгой",
    description: "Металлический блеск на бумаге, рельеф.",
    parameters: {
      "axis-elements": { min: 3, max: 7 },
      "axis-colors-count": { min: 0, max: 2 },
      "axis-saturation": { min: 7, max: 9 },
      "axis-lighting": { min: 8, max: 10 },
      "axis-texture": { min: 6, max: 9 },
      "axis-historical": { min: 5, max: 7 },
      "axis-abstract": { min: 3, max: 6 },
      "axis-simplicity": { min: 2, max: 6 }
    },
    color: "#908CDA",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-65",
    name: "Укиё-э",
    description: "Японская ксилография. Плоские цвета, контуры.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 5, max: 8 },
      "axis-saturation": { min: 5, max: 8 },
      "axis-lighting": { min: 6, max: 9 },
      "axis-texture": { min: 2, max: 4 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 5, max: 7 },
      "axis-simplicity": { min: 4, max: 7 }
    },
    color: "#95498C",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-66",
    name: "Фовизм",
    description: "Дикие цвета, упрощенные формы.",
    parameters: {
      "axis-elements": { min: 1, max: 4 },
      "axis-colors-count": { min: 8, max: 10 },
      "axis-saturation": { min: 9, max: 10 },
      "axis-lighting": { min: 8, max: 10 },
      "axis-texture": { min: 5, max: 8 },
      "axis-historical": { min: 6, max: 8 },
      "axis-abstract": { min: 3, max: 6 },
      "axis-simplicity": { min: 4, max: 7 }
    },
    color: "#D650A6",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-67",
    name: "Фрактал-арт",
    description: "Математические самоподобные узоры.",
    parameters: {
      "axis-elements": { min: 9, max: 10 },
      "axis-colors-count": { min: 1, max: 10 },
      "axis-saturation": { min: 9, max: 10 },
      "axis-lighting": { min: 5, max: 10 },
      "axis-texture": { min: 0, max: 2 },
      "axis-historical": { min: 0, max: 1 },
      "axis-abstract": { min: 0, max: 1 },
      "axis-simplicity": { min: 9, max: 10 }
    },
    color: "#C8A5F5",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-68",
    name: "Футуризм",
    description: "Динамика, скорость, энергия.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 3, max: 9 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 2, max: 6 },
      "axis-historical": { min: 6, max: 8 },
      "axis-abstract": { min: 2, max: 5 },
      "axis-simplicity": { min: 5, max: 8 }
    },
    color: "#E44150",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-69",
    name: "Цел-шейдинг",
    description: "Стилизация под мультфильм.",
    parameters: {
      "axis-elements": { min: 2, max: 5 },
      "axis-colors-count": { min: 3, max: 6 },
      "axis-saturation": { min: 7, max: 9 },
      "axis-lighting": { min: 5, max: 9 },
      "axis-texture": { min: 0, max: 1 },
      "axis-historical": { min: 0, max: 2 },
      "axis-abstract": { min: 5, max: 8 },
      "axis-simplicity": { min: 2, max: 5 }
    },
    color: "#DD0D15",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-70",
    name: "Цианотипия",
    description: "Сине-белый фотопроцесс.",
    parameters: {
      "axis-elements": { min: 4, max: 8 },
      "axis-colors-count": { min: 0, max: 1 },
      "axis-saturation": { min: 0, max: 2 },
      "axis-lighting": { min: 0, max: 10 },
      "axis-texture": { min: 2, max: 4 },
      "axis-historical": { min: 8, max: 10 },
      "axis-abstract": { min: 9, max: 10 },
      "axis-simplicity": { min: 3, max: 7 }
    },
    color: "#5E42BE",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-71",
    name: "Отпечаток (Stamp)",
    description: "Эффект штампа, чернила, неровности.",
    parameters: {
      "axis-elements": { min: 1, max: 4 },
      "axis-colors-count": { min: 0, max: 2 },
      "axis-saturation": { min: 6, max: 9 },
      "axis-lighting": { min: 5, max: 8 },
      "axis-texture": { min: 3, max: 6 },
      "axis-historical": { min: 3, max: 6 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 2, max: 5 }
    },
    color: "#114423",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-72",
    name: "Блинт (Blind Embossing)",
    description: "Слепое тиснение. Рельеф на бумаге без краски.",
    parameters: {
      "axis-elements": { min: 3, max: 6 },
      "axis-colors-count": { min: 0, max: 1 },
      "axis-saturation": { min: 0, max: 1 },
      "axis-lighting": { min: 7, max: 9 },
      "axis-texture": { min: 9, max: 10 },
      "axis-historical": { min: 6, max: 9 },
      "axis-abstract": { min: 4, max: 7 },
      "axis-simplicity": { min: 3, max: 6 }
    },
    color: "#6574D3",
    opacity: 0.4,
    examples: []
  },
  {
    id: "style-73",
    name: "Чеканка (Metal Embossed)",
    description: "Металлический рельеф, блики.",
    parameters: {
      "axis-elements": { min: 6, max: 9 },
      "axis-colors-count": { min: 1, max: 3 },
      "axis-saturation": { min: 2, max: 5 },
      "axis-lighting": { min: 7, max: 10 },
      "axis-texture": { min: 9, max: 10 },
      "axis-historical": { min: 7, max: 9 },
      "axis-abstract": { min: 5, max: 7 },
      "axis-simplicity": { min: 5, max: 8 }
    },
    color: "#C25CCC",
    opacity: 0.4,
    examples: []
  }
];
