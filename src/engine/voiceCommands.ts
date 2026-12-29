import {
  BlockId,
  CameraViewMode,
  DockSection,
  HARD_MAX_BLOCKS,
  InteractionMode,
  KingdomId,
  KingdomRelation,
  NuclearTargetPreset,
  PlacementDirection,
  PlacementPattern,
  VillagerBroadcastOrder,
  VillagerJobId,
  WORLD_YEAR_MAX,
  WORLD_YEAR_MIN,
} from '../types/duplicator';
import { Language } from '../i18n/translations';

export type VoiceAction =
  | { type: 'duplicate_now'; count?: number; blockId?: BlockId; pattern?: PlacementPattern }
  | { type: 'set_count'; count: number }
  | { type: 'set_block'; blockId: BlockId }
  | { type: 'set_pattern'; pattern: PlacementPattern }
  | { type: 'set_direction'; direction: PlacementDirection }
  | { type: 'set_mode'; mode: InteractionMode }
  | { type: 'atomic_tnt' }
  | { type: 'water_missile' }
  | { type: 'lava_missile' }
  | { type: 'launch_nuclear'; target?: NuclearTargetPreset }
  | { type: 'set_nuclear_radius'; radius: number }
  | { type: 'nuclear_mode' }
  | { type: 'fly_airplane' }
  | { type: 'talk_villager' }
  | { type: 'talk_king' }
  | { type: 'villager_order'; order: VillagerBroadcastOrder }
  | { type: 'spawn_villager' }
  | { type: 'spawn_villager_job'; job: VillagerJobId }
  | { type: 'spawn_golem' }
  | { type: 'spawn_raider' }
  | { type: 'spawn_zombie' }
  | { type: 'spawn_skeleton' }
  | { type: 'spawn_creeper' }
  | { type: 'spawn_spider' }
  | { type: 'spawn_sheep' }
  | { type: 'spawn_cow' }
  | { type: 'spawn_pig' }
  | { type: 'spawn_chicken' }
  | { type: 'spawn_wolf' }
  | { type: 'spawn_enderman' }
  | { type: 'summon_herobrine' }
  | { type: 'strike_lightning' }
  | { type: 'toggle_horror'; enabled?: boolean }
  | { type: 'spawn_king' }
  | { type: 'spawn_evil_tribe' }
  | { type: 'evil_tribe_wave' }
  | { type: 'toggle_borders'; show?: boolean }
  | { type: 'set_time'; preset: 'day' | 'sunset' | 'night' }
  | { type: 'extinguish_fires' }
  | { type: 'launch_raid' }
  | { type: 'set_world_size'; halfSize: number }
  | { type: 'reduce_blocks' }
  | { type: 'restore_settings' }
  | { type: 'undo' }
  | { type: 'clear_blocks' }
  | { type: 'clear_entities' }
  | { type: 'reset_camera' }
  | { type: 'set_camera'; mode: CameraViewMode }
  | { type: 'set_relation'; relation: KingdomRelation }
  | { type: 'set_year'; year: number }
  | { type: 'set_dock_section'; section: DockSection }
  | { type: 'war_victory'; winner: KingdomId }
  | { type: 'upgrade_country'; kingdom: KingdomId }
  | { type: 'toggle_auto_year'; enabled?: boolean }
  | { type: 'open_crafting' }
  | { type: 'open_config' }
  | { type: 'switch_language'; language: Language };

function normalizeDigits(text: string): string {
  return text
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function normalizeText(raw: string): string {
  return normalizeDigits(raw)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/[،,.!?؟]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const NUMBER_WORDS: Record<string, number> = {
  یک: 1,
  دو: 2,
  سه: 3,
  چهار: 4,
  پنج: 5,
  ده: 10,
  پانزده: 15,
  بیست: 20,
  سی: 30,
  چهل: 40,
  پنجاه: 50,
  صد: 100,
  یکصد: 100,
  دویست: 200,
  پانصد: 500,
  هزار: 1000,
  five: 5,
  ten: 10,
  twenty: 20,
  fifty: 50,
  hundred: 100,
  thousand: 1000,
};

function extractCount(text: string): number | undefined {
  const numMatch = text.match(/\b(\d{1,4})\b/);
  if (numMatch) {
    const val = parseInt(numMatch[1], 10);
    if (val >= 1) return Math.min(val, HARD_MAX_BLOCKS);
  }
  for (const [word, val] of Object.entries(NUMBER_WORDS)) {
    if (text.includes(word)) return val;
  }
  return undefined;
}

const BLOCK_KEYWORDS: Array<{ id: BlockId; words: string[] }> = [
  { id: 'diamond_block', words: ['diamond', 'الماس', 'دایموند'] },
  { id: 'gold_block', words: ['gold', 'طلا', 'گلد'] },
  { id: 'glowstone', words: ['glowstone', 'glow', 'سنگ نورانی', 'نورانی'] },
  { id: 'obsidian', words: ['obsidian', 'ابسیدین', 'ابسی دین'] },
  { id: 'stone_bricks', words: ['stone brick', 'آجر سنگی', 'سنگ آجر'] },
  { id: 'cobblestone', words: ['cobblestone', 'cobble', 'سنگ قلوه', 'قلوه سنگ'] },
  { id: 'granite', words: ['granite', 'گرانیت'] },
  { id: 'diorite', words: ['diorite', 'دیوریت'] },
  { id: 'andesite', words: ['andesite', 'آندزیت', 'اندزیت'] },
  { id: 'deepslate', words: ['deepslate', 'دیپ اسلیت', 'دیپ'] },
  { id: 'water', words: ['water', 'آب'] },
  { id: 'lava', words: ['lava', 'گدازه', 'لاوا'] },
  { id: 'oak_planks', words: ['plank', 'planks', 'wood', 'تخته', 'چوب', 'بلوط'] },
  { id: 'oak_log', words: ['log', 'trunk', 'تنه', 'کنده'] },
  { id: 'oak_leaves', words: ['leaves', 'leaf', 'برگ'] },
  { id: 'bricks', words: ['brick', 'bricks', 'آجر', 'اجر'] },
  { id: 'glass', words: ['glass', 'شیشه'] },
  { id: 'quartz', words: ['quartz', 'کوارتز'] },
  { id: 'sand', words: ['sand', 'شن', 'ماسه'] },
  { id: 'grass', words: ['grass', 'چمن', 'علف'] },
  { id: 'dirt', words: ['dirt', 'soil', 'خاک'] },
  { id: 'stone', words: ['stone', 'rock', 'سنگ'] },
];

const PATTERN_KEYWORDS: Array<{ id: PlacementPattern; words: string[] }> = [
  { id: 'dome', words: ['dome', 'sphere', 'arch', 'گنبد', 'کره', 'قوس'] },
  { id: 'spiral', words: ['spiral', 'swirl', 'مارپیچ', 'حلزونی'] },
  { id: 'ring', words: ['ring', 'circle', 'hollow', 'حلقه', 'دایره', 'توخالی'] },
  { id: 'cube', words: ['cube', 'box', 'مکعب'] },
  { id: 'platform', words: ['platform', 'floor', 'flat', 'سکو', 'کف', 'صفحه'] },
  { id: 'wall', words: ['wall', 'دیوار'] },
  { id: 'line', words: ['line', 'bridge', 'row', 'خط', 'پل', 'ردیف'] },
  { id: 'flood', words: ['flood', 'fill', 'spread', 'موجی', 'پر کردن', 'پخش'] },
];

const DIRECTION_KEYWORDS: Array<{ id: PlacementDirection; words: string[] }> = [
  { id: 'auto', words: ['auto', 'خودکار'] },
  { id: 'px', words: ['east', '+x', 'شرق', 'راست'] },
  { id: 'nx', words: ['west', '-x', 'غرب', 'چپ'] },
  { id: 'pz', words: ['south', '+z', 'جنوب', 'جلو'] },
  { id: 'nz', words: ['north', '-z', 'شمال', 'عقب'] },
  { id: 'py', words: ['up', '+y', 'بالا'] },
  { id: 'ny', words: ['down', '-y', 'پایین'] },
];

export function parseVoiceCommand(raw: string): VoiceAction | null {
  const t = normalizeText(raw);
  if (!t) return null;

  if (/(persian|farsi|فارسی)/.test(t)) return { type: 'switch_language', language: 'fa' };
  if (/(english|انگلیسی)/.test(t)) return { type: 'switch_language', language: 'en' };

  // Dedicated Bombs / Blocks / World section switching
  if (/(open bombs|bombs section|bomb menu|explosives|بخش بمب|منوی بمب|بمب ها|مواد منفجره)/.test(t)) {
    return { type: 'set_dock_section', section: 'bombs' };
  }
  if (/(open blocks|blocks section|block menu|بخش بلوک|منوی بلوک|بلوک ها)/.test(t)) {
    return { type: 'set_dock_section', section: 'blocks' };
  }
  if (/(open mobs|mobs section|mob menu|creatures|animals section|بخش موجودات|منوی موجودات|حیوانات|موجودات)/.test(t)) {
    return { type: 'set_dock_section', section: 'mobs' };
  }
  if (/(open world|world section|بخش جهان)/.test(t)) {
    return { type: 'set_dock_section', section: 'world' };
  }

  // War Victory & Country Upgrades
  if (/(emerald wins|emerald victory|west wins|زمرد ببرد|پیروزی زمرد|زمرد برنده)/.test(t)) {
    return { type: 'war_victory', winner: 'emerald' };
  }
  if (/(sapphire wins|sapphire victory|east wins|یاقوت ببرد|پیروزی یاقوت|یاقوت برنده)/.test(t)) {
    return { type: 'war_victory', winner: 'sapphire' };
  }
  if (/(upgrade emerald|advance emerald|develop emerald|ارتقای زمرد|پیشرفت زمرد)/.test(t)) {
    return { type: 'upgrade_country', kingdom: 'emerald' };
  }
  if (/(upgrade sapphire|advance sapphire|develop sapphire|ارتقای یاقوت|پیشرفت یاقوت)/.test(t)) {
    return { type: 'upgrade_country', kingdom: 'sapphire' };
  }

  // Historical Year / Future Progression voice controls
  if (/(pause year|stop year|stop time progression|توقف سال|توقف زمان)/.test(t)) {
    return { type: 'toggle_auto_year', enabled: false };
  }
  if (/(advance time|auto year|progress to future|پیشرفت به آینده|گذر زمان)/.test(t)) {
    return { type: 'toggle_auto_year', enabled: true };
  }
  const yearMatch = t.match(/\b(18\d{2}|19\d{2}|20\d{2}|21[0-4]\d|2150)\b/);
  if (yearMatch) {
    const yr = Math.max(WORLD_YEAR_MIN, Math.min(WORLD_YEAR_MAX, parseInt(yearMatch[1], 10)));
    return { type: 'set_year', year: yr };
  }
  if (/(future|futuristic|آینده|آینده نگر)/.test(t)) {
    return { type: 'set_year', year: 2075 };
  }
  if (/(modern era|today|امروزی|مدرن)/.test(t)) {
    return { type: 'set_year', year: 2026 };
  }
  if (/(industrial|صنعتی)/.test(t)) {
    return { type: 'set_year', year: 1950 };
  }
  if (/(historic|old days|past|گذشته|قدیمی|تاریخی)/.test(t)) {
    return { type: 'set_year', year: 1900 };
  }

  // Nuclear Missile & adjustable 10–20 block blast radius (check before generic nuclear/atomic TNT!)
  if (/(radius|blast|شعاع|محدوده)/.test(t) && /(nuclear|nuke|missile|هسته|موشک|اتمی)/.test(t)) {
    const r = extractCount(t);
    if (r !== undefined) {
      return { type: 'set_nuclear_radius', radius: Math.max(10, Math.min(20, r)) };
    }
  }
  if (/(nuclear missile|nuke|launch nuclear|fire nuclear|icbm|موشک هسته|موشک اتمی|بمب هسته|شلیک هسته|پرتاب هسته)/.test(t)) {
    if (/(emerald|زمرد)/.test(t)) return { type: 'launch_nuclear', target: 'emerald' };
    if (/(sapphire|یاقوت)/.test(t)) return { type: 'launch_nuclear', target: 'sapphire' };
    if (/(evil|شرور)/.test(t)) return { type: 'launch_nuclear', target: 'evil_tribe' };
    if (/(center|middle|border|مرکز|وسط|مرز)/.test(t)) return { type: 'launch_nuclear', target: 'center' };
    return { type: 'nuclear_mode' };
  }

  // Water & Lava Missiles (check before plain water/lava block names!)
  if (/(water missile|water rocket|موشک آب|راکت آب)/.test(t)) return { type: 'water_missile' };
  if (/(lava missile|lava rocket|fire missile|موشک گدازه|موشک لاوا|راکت گدازه)/.test(t)) return { type: 'lava_missile' };

  // Atomic TNT
  if (/(atomic|tnt|explode|boom|تی ان تی|اتمی|انفجار|منفجر|بمب)/.test(t)) {
    return { type: 'atomic_tnt' };
  }

  // Camera perspective & crafting voice commands
  if (/(first person|1st person|fps|اول شخص|دوربین اول)/.test(t)) return { type: 'set_camera', mode: 'first_person' };
  if (/(third person|3rd person|tps|سوم شخص|دوربین سوم)/.test(t)) return { type: 'set_camera', mode: 'third_person' };
  if (/(orbit view|sandbox view|free cam|نمای آزاد|دوربین آزاد)/.test(t)) return { type: 'set_camera', mode: 'orbit' };
  if (/(crafting|craft table|inventory|ساخت و ساز|میز ساخت|موجودی|اینونتوری)/.test(t)) return { type: 'open_crafting' };

  // Two-village / two-kingdom Peace & War voice controls
  if (/(declare war|start war|go to war|kingdom war|village war|war between|two villages|اعلام جنگ|شروع جنگ|بجنگند|جنگ بین دو روستا|جنگ)/.test(t)) {
    return { type: 'set_relation', relation: 'war' };
  }
  if (/(make peace|stop war|stop fighting|ceasefire|peace between|peace|برقراری صلح|توقف جنگ|آتش بس|صلح بین دو روستا|صلح)/.test(t)) {
    return { type: 'set_relation', relation: 'peace' };
  }

  // Airplane flight
  if (/(airplane|plane|aircraft|fly|هواپیما|پرواز)/.test(t)) return { type: 'fly_airplane' };

  // Castle Ruler / King talk & spawn + villager broadcast commands
  if (/(gather at castle|come to castle|assemble|gather villagers|gather everyone|به قلعه|جمع شوید|گرد هم|دور قلعه)/.test(t)) {
    return { type: 'villager_order', order: 'gather_castle' };
  }
  if (/(bow to king|bow|salute king|respect king|respect ruler|تعظیم|احترام به پادشاه|احترام به حاکم)/.test(t)) {
    return { type: 'villager_order', order: 'bow_king' };
  }
  if (/(cheer|celebrate|hurrah|applaud|شادی|هورا|جشن)/.test(t)) {
    return { type: 'villager_order', order: 'cheer' };
  }
  if (/(go to work|back to work|resume work|work harder|سر کار|کار کنید|به کار برگردید)/.test(t)) {
    return { type: 'villager_order', order: 'work' };
  }
  if (/(defend castle|defend village|protect king|guard|دفاع کنید|محافظت کنید|نگهبانی)/.test(t)) {
    return { type: 'villager_order', order: 'defend' };
  }
  if (/(talk|chat|speak|meet|صحبت|حرف|چت|گفتگو|دیدار)/.test(t) && /(king|ruler|monarch|castle|پادشاه|حاکم|قلعه|شاه)/.test(t)) {
    return { type: 'talk_king' };
  }
  if (/(spawn king|new king|create king|ساخت پادشاه|پادشاه جدید|حاکم جدید)/.test(t)) {
    return { type: 'spawn_king' };
  }
  if (/(king|ruler|monarch|پادشاه|حاکم|شاه)/.test(t)) {
    return { type: 'talk_king' };
  }

  // Villager talk
  if (/(talk|chat|speak|صحبت|حرف|چت|گفتگو)/.test(t) && /(villager|روستایی|ویلیجر|npc)/.test(t)) {
    return { type: 'talk_villager' };
  }

  // Gray Raiders & coordinated bombing raids
  if (/(coordinated raid|start raid|launch raid|bombard|airstrike|raider attack|حمله هماهنگ|شروع حمله|بمباران|حمله مهاجمان)/.test(t)) {
    return { type: 'launch_raid' };
  }
  if (/(gray raider|grey raider|raider|bomber|مهاجم خاکستری|مهاجم|بمب انداز)/.test(t)) {
    return { type: 'spawn_raider' };
  }

  // Specific Villager professions (check before generic villager keyword)
  if (/(farmer|کشاورز|مزرعه دار)/.test(t)) return { type: 'spawn_villager_job', job: 'farmer' };
  if (/(blacksmith|smith|آهنگر|اهنگر)/.test(t)) return { type: 'spawn_villager_job', job: 'blacksmith' };
  if (/(butcher|قصاب)/.test(t)) return { type: 'spawn_villager_job', job: 'butcher' };
  if (/(fisherman|fisher|ماهیگیر|ماهی گیر)/.test(t)) return { type: 'spawn_villager_job', job: 'fisherman' };
  if (/(builder|mason|carpenter|بنا|سازنده|معمار)/.test(t)) return { type: 'spawn_villager_job', job: 'builder' };

  // Territory Borders & Country Size Map toggle
  if (/(hide border|close border|hide map|مخفی کردن مرز|بستن مرز|حذف مرز)/.test(t)) {
    return { type: 'toggle_borders', show: false };
  }
  if (/(show border|country border|territory border|country size|world border|borders|border map|نمایش مرز|مرز کشور|مرزها|اندازه کشور|نقشه مرز)/.test(t)) {
    return { type: 'toggle_borders', show: true };
  }

  // Evil Tribe hostile faction & invasion wave
  if (/(evil tribe attack|evil tribe wave|evil wave|evil war|evil invasion|حمله قبیله شرور|یورش قبیله شرور|موج قبیله شرور)/.test(t)) {
    return { type: 'evil_tribe_wave' };
  }
  if (/(evil tribe|evil warrior|dark tribe|قبیله شرور|جنگجوی شرور)/.test(t)) {
    return { type: 'spawn_evil_tribe' };
  }

  // Herobrine, Horror Mode, Lightning & New Creatures
  if (/(herobrine|hero brine|هیروبراین|هیرو براین)/.test(t)) return { type: 'summon_herobrine' };
  if (/(horror off|disable horror|stop horror|end horror|خاموش کردن ترس|توقف ترسناک|پایان وحشت)/.test(t)) {
    return { type: 'toggle_horror', enabled: false };
  }
  if (/(horror mode|horror on|scary mode|nightmare|dark storm|حالت ترسناک|حالت وحشت|وحشتناک|ترسناک)/.test(t)) {
    return { type: 'toggle_horror', enabled: true };
  }
  if (/(lightning|thunder|bolt|صاعقه|رعد و برق|آذرخش|رعد)/.test(t)) return { type: 'strike_lightning' };
  if (/(enderman|ender man|اندرمن|اندر من)/.test(t)) return { type: 'spawn_enderman' };
  if (/(sheep|lamb|گوسفند|بره)/.test(t)) return { type: 'spawn_sheep' };
  if (/(cow|bull|گاو)/.test(t)) return { type: 'spawn_cow' };
  if (/(pig|hog|خوک)/.test(t)) return { type: 'spawn_pig' };
  if (/(chicken|hen|rooster|مرغ|جوجه)/.test(t)) return { type: 'spawn_chicken' };
  if (/(wolf|dog|گرگ|سگ)/.test(t)) return { type: 'spawn_wolf' };

  // New Mobs: Creeper & Spider
  if (/(creeper|green mob|کریپر|موب سبز)/.test(t)) return { type: 'spawn_creeper' };
  if (/(spider|عنکبوت)/.test(t)) return { type: 'spawn_spider' };

  // Iron Golem & Villager spawn
  if (/(golem|گولم|غول آهنی)/.test(t)) return { type: 'spawn_golem' };
  if (/(villager|npc|روستایی|ویلیجر)/.test(t)) return { type: 'spawn_villager' };

  // Day / Night Cycle, Zombies, Skeletons, Flint & Steel, Fire
  if (/(extinguish|put out fire|stop fire|clear fire|خاموش کردن آتش|خاموش کن آتش|اطفاء حریق|آتش را خاموش)/.test(t)) {
    return { type: 'extinguish_fires' };
  }
  if (/(flint and steel|flint|lighter|ignite|start fire|fire mode|چخماق|فندک|آتش بزن|شعله)/.test(t)) {
    return { type: 'set_mode', mode: 'flint_steel' };
  }
  if (/(zombie|زامبی)/.test(t)) return { type: 'spawn_zombie' };
  if (/(skeleton|اسکلت)/.test(t)) return { type: 'spawn_skeleton' };
  if (/(sunset|dusk|evening|غروب|عصر)/.test(t)) return { type: 'set_time', preset: 'sunset' };
  if (/(night|midnight|dark|شب|تاریک)/.test(t)) return { type: 'set_time', preset: 'night' };
  if (/(morning|daytime|day time|make it day|set day|صبح|روز)/.test(t)) return { type: 'set_time', preset: 'day' };

  // World settings voice shortcuts (massive world scale)
  if (/(huge world|giant world|big world|large world|expand world|دنیای بزرگ|جهان بزرگ|نقشه بزرگ)/.test(t)) {
    return { type: 'set_world_size', halfSize: 54 };
  }
  if (/(small world|دنیای کوچک|جهان کوچک)/.test(t)) {
    return { type: 'set_world_size', halfSize: 28 };
  }
  if (/(reduce block|fewer block|less block|کاهش بلوک|کم کردن بلوک)/.test(t)) {
    return { type: 'reduce_blocks' };
  }
  if (/(restore|previous setting|بازگردانی تنظیمات|تنظیمات قبلی)/.test(t)) {
    return { type: 'restore_settings' };
  }

  // Utility
  if (/(undo|revert|برگشت|لغو|واگرد)/.test(t)) return { type: 'undo' };
  if (/(reset camera|center camera|camera|دوربین)/.test(t)) return { type: 'reset_camera' };
  if (/(clear mob|clear entit|remove mob|حذف موجود)/.test(t)) return { type: 'clear_entities' };
  if (/(clear|reset world|wipe|پاک کن|پاک کردن|خالی کن)/.test(t)) return { type: 'clear_blocks' };
  if (/(setting|config|menu|تنظیمات|منو)/.test(t)) return { type: 'open_config' };

  if (/(break mode|destroy|mine|شکستن|تخریب)/.test(t)) return { type: 'set_mode', mode: 'break' };
  if (/(place mode|قرار دادن)/.test(t)) return { type: 'set_mode', mode: 'place' };

  const matchedBlock = BLOCK_KEYWORDS.find((e) => e.words.some((w) => t.includes(w)))?.id;
  const matchedPattern = PATTERN_KEYWORDS.find((e) => e.words.some((w) => t.includes(w)))?.id;
  const matchedDirection = DIRECTION_KEYWORDS.find((e) => e.words.some((w) => t.includes(w)))?.id;
  const count = extractCount(t);
  const wantsDup = /(duplicate|build|generate|spawn|make|create|تکثیر|بساز|تولید|بگذار|بزار|بچین)/.test(t);

  if (wantsDup && (count !== undefined || matchedBlock || matchedPattern)) {
    return { type: 'duplicate_now', count, blockId: matchedBlock, pattern: matchedPattern };
  }
  if (matchedPattern && !count && !matchedBlock) return { type: 'set_pattern', pattern: matchedPattern };
  if (matchedDirection && !count && !matchedBlock) return { type: 'set_direction', direction: matchedDirection };
  if (count !== undefined && (matchedBlock || matchedPattern)) {
    return { type: 'duplicate_now', count, blockId: matchedBlock, pattern: matchedPattern };
  }
  if (count !== undefined) return { type: 'set_count', count };
  if (matchedBlock) return { type: 'set_block', blockId: matchedBlock };

  return null;
}
