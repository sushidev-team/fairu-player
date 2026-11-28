import type { Meta, StoryObj } from '@storybook/react';
import { PauseAd } from './PauseAd';
const meta = { title: 'Ads/PauseAd', component: PauseAd, decorators: [(Story) => <div style={{position:'relative',width:640,height:360,background:'#121212'}}><Story /></div>], args: { ad: { id:'pause-fixture', imageUrl:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240"><rect width="480" height="240" fill="%23ed4747"/><text x="80" y="130" fill="white" font-size="30">A moment for our sponsor</text></svg>', title:'Sponsor message', clickThroughUrl:'https://example.test/sponsor' }, onClick:()=>{}, onDismiss:()=>{} } } satisfies Meta<typeof PauseAd>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithoutLink: Story = { args: {ad: {...meta.args.ad,clickThroughUrl:undefined}} };
