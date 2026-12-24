// OpenCode 2 plugin. OpenCode itself provides "@opencode/plugin"; there is nothing to install.
import { Plugin } from '@opencode/plugin';
import { beat } from '../beat.mjs';

export default Plugin.define({
  id: 'buildlog',
  async setup(ctx) {
    // Not awaited: a slow network must never hold up a prompt or a tool.
    await ctx.session.hook('prompt', () => void beat('opencode'));
    await ctx.tool.hook('execute.after', () => void beat('opencode'));
  },
});
