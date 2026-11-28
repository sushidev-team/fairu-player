import type { Meta, StoryObj } from '@storybook/react';
import { AudioPlayer } from '@/components/AudioPlayer';
import { SAMPLE_AUDIO, poster } from '@/stories/fixtures';
const meta = {title:'Examples/AudioFeatures',component:AudioPlayer,args:{track:{id:'fixture-episode',src:SAMPLE_AUDIO.tRex,title:'An episode from the library',artwork:poster('Library')},showChapters:true,showPlaylist:true}} satisfies Meta<typeof AudioPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Episode: Story = {};
export const Compact: Story = {args:{compact:true}};
