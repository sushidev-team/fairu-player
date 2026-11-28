import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SubtitleSettings } from './SubtitleSettings';
import { DEFAULT_SUBTITLE_STYLE, SUBTITLE_PRESETS, findPreset, normalizeStyle } from '@/core/subtitleStyle';
const meta = {title:'Controls/SubtitleSettings',component:SubtitleSettings} satisfies Meta<typeof SubtitleSettings>;
export default meta;
type Story = StoryObj<typeof SubtitleSettings>;
export const Editable: Story = {render:()=> <SettingsExample />};
function SettingsExample(){const [style,setStyle]=useState(DEFAULT_SUBTITLE_STYLE);return <SubtitleSettings style={style} onStyleChange={updates=>setStyle(current=>normalizeStyle({...current,...updates}))} presets={SUBTITLE_PRESETS} onPresetSelect={name=>{const preset=findPreset(name);if(preset)setStyle(normalizeStyle(preset.style));}} onReset={()=>setStyle(DEFAULT_SUBTITLE_STYLE)} />;}
