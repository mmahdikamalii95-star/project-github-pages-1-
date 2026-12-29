import { useState } from 'react';
import { Hammer, Sword, Utensils, X } from 'lucide-react';
import { Language, Translations, formatNumber } from '../i18n/translations';
import {
  BlockId,
  CRAFTING_RECIPES,
  HeldToolId,
  SurvivalItemId,
  TOOL_STATS,
} from '../types/duplicator';

interface CraftingInventoryModalProps {
  open: boolean;
  language: Language;
  t: Translations;
  icons: Record<BlockId, string>;
  inventory: Record<SurvivalItemId, number>;
  heldTool: HeldToolId;
  onCraft: (recipeId: string) => void;
  onEquipTool: (tool: HeldToolId) => void;
  onEatFood: (item: 'bread' | 'beef') => void;
  onSelectBlockFromInv: (block: BlockId) => void;
  onClose: () => void;
}

const ITEM_SWATCH: Record<SurvivalItemId, string> = {
  oak_log: '#6d5533',
  oak_planks: '#b6905b',
  stick: '#8c6239',
  cobblestone: '#7e7e7e',
  stone: '#8d8f90',
  stone_bricks: '#7a7d7e',
  dirt: '#866043',
  sand: '#dccb95',
  glass: '#bae6fd',
  bricks: '#9c5240',
  gold_block: '#e5b93a',
  diamond_block: '#4ddbd6',
  glowstone: '#f6d275',
  iron_ingot: '#d1d5db',
  wheat: '#eab308',
  bread: '#c28538',
  beef: '#b91c1c',
  torch: '#fbbf24',
  wood_pickaxe: '#b6905b',
  stone_pickaxe: '#9ca3af',
  iron_sword: '#e5e7eb',
  diamond_sword: '#22d3ee',
};

const BLOCK_ITEM_IDS = new Set<string>([
  'oak_log',
  'oak_planks',
  'cobblestone',
  'stone',
  'stone_bricks',
  'dirt',
  'sand',
  'glass',
  'bricks',
  'gold_block',
  'diamond_block',
  'glowstone',
]);

function ItemIcon({ item, icons, size = 'md' }: { item: SurvivalItemId; icons: Record<BlockId, string>; size?: 'sm' | 'md' }) {
  const cls = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';
  if (BLOCK_ITEM_IDS.has(item)) {
    return <img src={icons[item as BlockId]} alt={item} className={`${cls} pixelated shrink-0`} draggable={false} />;
  }
  const color = ITEM_SWATCH[item];
  if (item === 'iron_sword' || item === 'diamond_sword') {
    return <Sword className={cls} style={{ color }} />;
  }
  if (item === 'wood_pickaxe' || item === 'stone_pickaxe') {
    return <Hammer className={cls} style={{ color }} />;
  }
  if (item === 'bread' || item === 'beef') {
    return <Utensils className={cls} style={{ color }} />;
  }
  return (
    <span
      className={`${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} block border border-black/40 shrink-0`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    />
  );
}

const EQUIPABLE_TOOLS: HeldToolId[] = [
  'hand',
  'wood_pickaxe',
  'stone_pickaxe',
  'iron_sword',
  'diamond_sword',
  'torch',
];

export function CraftingInventoryModal({
  open,
  language,
  t,
  icons,
  inventory,
  heldTool,
  onCraft,
  onEquipTool,
  onEatFood,
  onSelectBlockFromInv,
  onClose,
}: CraftingInventoryModalProps) {
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(CRAFTING_RECIPES[0].id);

  if (!open) return null;

  const selectedRecipe =
    CRAFTING_RECIPES.find((r) => r.id === selectedRecipeId) ?? CRAFTING_RECIPES[0];
  const canCraftRecipe = (recipe: (typeof CRAFTING_RECIPES)[number]) =>
    recipe.ingredients.every((ing) => (inventory[ing.item] ?? 0) >= ing.count);

  const inventoryList = Object.keys(inventory) as SurvivalItemId[];

  return (
    <div
      className="fixed inset-0 z-45 flex items-center justify-center p-4 bg-black/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.craftingTitle}
    >
      {/* Authentic beveled Minecraft stone inventory panel */}
      <div className="w-full max-w-3xl max-h-[88vh] bg-[#c6c6c6] text-[#1f1f1f] border-4 border-t-[#f5f5f5] border-s-[#f5f5f5] border-b-[#555555] border-e-[#555555] shadow-[0_24px_60px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 flex items-center justify-between border-b-2 border-[#7f7f7f] bg-[#b5b5b5]">
          <h2 className="text-base font-bold text-[#1f1f1f]">{t.craftingTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 bg-[#8b8b8b] hover:bg-[#a0a0a0] border-2 border-t-[#373737] border-s-[#373737] border-b-[#ffffff] border-e-[#ffffff] text-white cursor-pointer"
            aria-label={t.closeLabel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto mc-scroll p-4 space-y-5">
          {/* Top Row: Crafting Table 3x3 Preview + Recipe Picker */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Visual 3x3 Crafting Bench */}
            <div className="bg-[#b0b0b0] p-3 border-2 border-t-[#555555] border-s-[#555555] border-b-[#e8e8e8] border-e-[#e8e8e8]">
              <div className="text-xs font-bold text-[#2b2b2b] mb-2">{t.craftingGridLabel}</div>
              <div className="flex items-center justify-center gap-4">
                <div className="grid grid-cols-3 gap-1">
                  {selectedRecipe.gridPattern.map((slotItem, idx) => (
                    <div
                      key={idx}
                      className="w-11 h-11 bg-[#8b8b8b] border-2 border-t-[#373737] border-s-[#373737] border-b-[#ffffff] border-e-[#ffffff] flex items-center justify-center"
                    >
                      {slotItem && <ItemIcon item={slotItem} icons={icons} />}
                    </div>
                  ))}
                </div>
                <span className="text-xl font-bold text-[#3f3f3f]">→</span>
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-14 h-14 bg-[#8b8b8b] border-2 border-t-[#373737] border-s-[#373737] border-b-[#ffffff] border-e-[#ffffff] flex items-center justify-center relative">
                    <ItemIcon item={selectedRecipe.output} icons={icons} />
                    <span className="absolute bottom-0.5 end-1 text-[11px] font-mono font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] ltr-nums">
                      {formatNumber(selectedRecipe.outputCount, language)}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!canCraftRecipe(selectedRecipe)}
                    onClick={() => onCraft(selectedRecipe.id)}
                    className="px-3 py-1 bg-[#3f8f2f] hover:bg-[#4ea93b] disabled:bg-[#777] disabled:text-stone-300 text-white text-xs font-bold border-2 border-t-[#79d964] border-s-[#79d964] border-b-[#1f4f16] border-e-[#1f4f16] disabled:border-[#555] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {t.craftBtn}
                  </button>
                </div>
              </div>
              <div className="mt-3 text-center text-xs font-semibold text-[#222]">
                {t.survivalItems[selectedRecipe.output]}
              </div>
              <div className="mt-1.5 flex flex-wrap justify-center gap-2 text-[11px]">
                {selectedRecipe.ingredients.map((ing) => {
                  const have = inventory[ing.item] ?? 0;
                  const enough = have >= ing.count;
                  return (
                    <span
                      key={ing.item}
                      className={`font-mono ${enough ? 'text-[#14532d] font-semibold' : 'text-[#7f1d1d] font-semibold'}`}
                    >
                      {t.survivalItems[ing.item]}: {formatNumber(have, language)}/{formatNumber(ing.count, language)}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Right: Clickable Recipe List */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#2b2b2b] mb-1.5">{t.recipesLabel}</div>
              <div className="grid grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto mc-scroll pe-1">
                {CRAFTING_RECIPES.map((recipe) => {
                  const active = recipe.id === selectedRecipe.id;
                  const ready = canCraftRecipe(recipe);
                  return (
                    <button
                      key={recipe.id}
                      type="button"
                      onClick={() => setSelectedRecipeId(recipe.id)}
                      className={`flex items-center gap-2 px-2 py-1.5 text-start border-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#6e8c68] text-white border-t-[#b8dab0] border-s-[#b8dab0] border-b-[#32472d] border-e-[#32472d]'
                          : ready
                            ? 'bg-[#a8a8a8] text-[#111] border-t-[#e5e5e5] border-s-[#e5e5e5] border-b-[#555] border-e-[#555] hover:bg-[#b8b8b8]'
                            : 'bg-[#8d8d8d] text-[#3a3a3a] border-t-[#a5a5a5] border-s-[#a5a5a5] border-b-[#555] border-e-[#555]'
                      }`}
                    >
                      <ItemIcon item={recipe.output} icons={icons} size="sm" />
                      <span className="text-[11px] font-semibold truncate">
                        {t.survivalItems[recipe.output]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Equip Tool Bar & Quick Food */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-[#7f7f7f]">
            <div>
              <div className="text-xs font-bold text-[#2b2b2b] mb-1.5">{t.equipToolLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {EQUIPABLE_TOOLS.map((toolId) => {
                  const owned = toolId === 'hand' || (inventory[toolId as SurvivalItemId] ?? 0) > 0;
                  const active = heldTool === toolId;
                  const stats = TOOL_STATS[toolId];
                  return (
                    <button
                      key={toolId}
                      type="button"
                      disabled={!owned}
                      onClick={() => onEquipTool(toolId)}
                      className={`px-2.5 py-1 text-[11px] font-semibold border-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
                        active
                          ? 'bg-[#2c7a7b] text-white border-t-[#7fd9d9] border-s-[#7fd9d9] border-b-[#174646] border-e-[#174646]'
                          : 'bg-[#9b9b9b] text-[#111] border-t-[#dcdcdc] border-s-[#dcdcdc] border-b-[#4a4a4a] border-e-[#4a4a4a] hover:bg-[#acacac]'
                      }`}
                    >
                      {t.heldTools[toolId]} ({formatNumber(stats.damage, language)})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={(inventory.bread ?? 0) <= 0}
                onClick={() => onEatFood('bread')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#a86a24] hover:bg-[#bf7a2b] disabled:opacity-40 text-white text-xs font-bold border-2 border-t-[#e5b869] border-s-[#e5b869] border-b-[#5c360d] border-e-[#5c360d] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>
                  {t.eatBreadBtn} ({formatNumber(inventory.bread ?? 0, language)})
                </span>
              </button>
              <button
                type="button"
                disabled={(inventory.beef ?? 0) <= 0}
                onClick={() => onEatFood('beef')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#8f2424] hover:bg-[#a92c2c] disabled:opacity-40 text-white text-xs font-bold border-2 border-t-[#e57373] border-s-[#e57373] border-b-[#4a0f0f] border-e-[#4a0f0f] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>
                  {t.eatBeefBtn} ({formatNumber(inventory.beef ?? 0, language)})
                </span>
              </button>
            </div>
          </div>

          {/* Full Inventory Slots Grid */}
          <div>
            <div className="text-xs font-bold text-[#2b2b2b] mb-2">{t.inventoryLabel}</div>
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-11 gap-1.5">
              {inventoryList.map((itemId) => {
                const count = inventory[itemId] ?? 0;
                const isBlock = BLOCK_ITEM_IDS.has(itemId);
                return (
                  <button
                    key={itemId}
                    type="button"
                    onClick={() => {
                      if (isBlock) onSelectBlockFromInv(itemId as BlockId);
                      else if (itemId === 'bread' || itemId === 'beef') {
                        if (count > 0) onEatFood(itemId);
                      } else if (EQUIPABLE_TOOLS.includes(itemId as HeldToolId) && count > 0) {
                        onEquipTool(itemId as HeldToolId);
                      }
                    }}
                    className={`relative aspect-square bg-[#8b8b8b] border-2 border-t-[#373737] border-s-[#373737] border-b-[#ffffff] border-e-[#ffffff] flex items-center justify-center cursor-pointer hover:bg-[#9c9c9c] ${
                      count === 0 ? 'opacity-45' : ''
                    }`}
                    title={`${t.survivalItems[itemId]} (${formatNumber(count, language)})`}
                  >
                    <ItemIcon item={itemId} icons={icons} />
                    <span className="absolute bottom-0.5 end-1 text-[10px] font-mono font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)] ltr-nums">
                      {formatNumber(count, language)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
