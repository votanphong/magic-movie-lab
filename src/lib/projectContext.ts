import { store } from '../store/store';

export const getCurrentProjectId = (): string | null => {
  const state = store.getState();
  return state.project.currentProject?.id || null;
};

export const requireCurrentProjectId = (): string => {
  const projectId = getCurrentProjectId();
  if (!projectId) {
    throw new Error('No current project selected');
  }
  return projectId;
};