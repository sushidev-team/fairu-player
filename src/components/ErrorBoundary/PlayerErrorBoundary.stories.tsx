import type { Meta, StoryObj } from '@storybook/react';
import { PlayerErrorBoundary } from './PlayerErrorBoundary';
const meta = {title:'Player/ErrorBoundary',component:PlayerErrorBoundary,args:{subsystem:'storybook-player',children:<p>Player content renders normally.</p>}} satisfies Meta<typeof PlayerErrorBoundary>;
export default meta;
type Story = StoryObj<typeof meta>;
function BrokenContent(): never {throw new Error('Synthetic player failure');}
export const Healthy: Story = {};
export const RecoverableFailure: Story = {args:{children:<BrokenContent />}};
export const CustomFallback: Story = {args:{children:<BrokenContent />,fallback:<p>Playback is temporarily unavailable.</p>}};
