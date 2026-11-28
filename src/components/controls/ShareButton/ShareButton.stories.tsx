import type { Meta, StoryObj } from '@storybook/react';
import { ShareButton } from './ShareButton';
const meta = {title:'Controls/ShareButton',component:ShareButton,args:{currentTime:90,copyShareUrl:async(): Promise<boolean>=>true}} satisfies Meta<typeof ShareButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const CopyTimestamp: Story = {};
export const ClipboardUnavailable: Story = {args:{copyShareUrl:async()=>false}};
export const Disabled: Story = {args:{disabled:true}};
