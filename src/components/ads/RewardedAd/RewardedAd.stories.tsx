import type { Meta, StoryObj } from '@storybook/react';
import { RewardedAd } from './RewardedAd';
const meta = { title: 'Ads/RewardedAd', component: RewardedAd, decorators:[(Story)=><div style={{position:'relative',width:640,height:360,background:'#121212'}}><Story /></div>], args: { ad:{id:'reward-fixture',src:'https://example.test/sponsor.mp4',duration:30,title:'Watch to unlock',rewardDescription:'Unlock this episode'}, remaining:30,percentage:0,earned:false,needsGesture:true,videoRef:{current:null},onClose:()=>{},onClick:()=>{},onPlay:()=>{} } } satisfies Meta<typeof RewardedAd>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ReadyToWatch: Story = {};
export const InProgress: Story = {args:{remaining:15,percentage:50,needsGesture:false}};
export const RewardEarned: Story = {args:{remaining:0,percentage:100,earned:true,needsGesture:false}};
