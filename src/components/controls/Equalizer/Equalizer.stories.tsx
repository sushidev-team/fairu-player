import type { Meta, StoryObj } from '@storybook/react';
import { Equalizer } from './Equalizer';
import { DEFAULT_BANDS, EQUALIZER_PRESETS } from '@/core/equalizer';
const meta = {title:'Controls/Equalizer',component:Equalizer,args:{bands:DEFAULT_BANDS.map(band=>({...band})),presets:EQUALIZER_PRESETS,currentPreset:'flat',enabled:true,onToggle:()=>{},onBandChange:()=>{},onPresetSelect:()=>{},onReset:()=>{}}} satisfies Meta<typeof Equalizer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Flat: Story = {};
export const Disabled: Story = {args:{enabled:false}};
export const CrossOriginSource: Story = {args:{blockedByCors:true}};
