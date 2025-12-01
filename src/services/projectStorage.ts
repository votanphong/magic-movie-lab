interface ProjectEditorState {
  currentVideo: any | null;
  workingVideo: any | null;
  currentTime: number;
  importedVideos: Array<{ id: string; name: string; url: string }>;
}

const getStorageKey = (projectId: string) => `project_${projectId}_editor`;

export const projectStorage = {
  save(projectId: string, state: ProjectEditorState) {
    localStorage.setItem(getStorageKey(projectId), JSON.stringify(state));
  },

  load(projectId: string): ProjectEditorState | null {
    const data = localStorage.getItem(getStorageKey(projectId));
    return data ? JSON.parse(data) : null;
  },

  clear(projectId: string) {
    localStorage.removeItem(getStorageKey(projectId));
  }
};
