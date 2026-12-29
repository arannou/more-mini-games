import './shell/shell.css';
import { games } from './games/registry';
import { startShell } from './shell/shell';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('The page has no #app element.');
startShell(root, games);
