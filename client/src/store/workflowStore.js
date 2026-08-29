import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';
import api from '../services/api';

export const useWorkflowStore = create((set, get) => ({
  activeWorkflow: null,
  nodes: [],
  edges: [],
  selectedNode: null,
  isSaving: false,
  isExecuting: false,
  isGenerating: false,
  activeExecutionId: null,
  error: null,

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection) => {
    set({
      edges: addEdge({ ...connection, animated: true }, get().edges),
    });
  },

  addNode: (nodeType, position = { x: 250, y: 150 }, templateData = {}) => {
    const id = `node_${Date.now().toString().slice(-6)}`;
    const newNode = {
      id,
      type: nodeType,
      position,
      data: {
        label: templateData.label || `${capitalize(nodeType.replace('_', ' '))} Step`,
        category: templateData.category || 'Action',
        action: templateData.action || 'execute',
        config: templateData.config || {},
      },
    };

    set({
      nodes: [...get().nodes, newNode],
      selectedNode: newNode,
    });

    return newNode;
  },

  updateNodeData: (nodeId, dataUpdate) => {
    const updatedNodes = get().nodes.map((node) => {
      if (node.id === nodeId) {
        const updated = {
          ...node,
          data: {
            ...node.data,
            ...dataUpdate,
            config: {
              ...(node.data.config || {}),
              ...(dataUpdate.config || {}),
            },
          },
        };
        if (get().selectedNode?.id === nodeId) {
          set({ selectedNode: updated });
        }
        return updated;
      }
      return node;
    });

    set({ nodes: updatedNodes });
  },

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== nodeId),
      edges: get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNode: get().selectedNode?.id === nodeId ? null : get().selectedNode,
    });
  },

  selectNode: (node) => set({ selectedNode: node }),

  loadWorkflow: (workflow) => {
    set({
      activeWorkflow: workflow,
      nodes: workflow.nodes || [],
      edges: workflow.edges || [],
      selectedNode: null,
    });
  },

  clearCanvas: () => {
    set({
      activeWorkflow: null,
      nodes: [],
      edges: [],
      selectedNode: null,
    });
  },

  saveWorkflow: async (workflowData = {}) => {
    set({ isSaving: true, error: null });
    const { activeWorkflow, nodes, edges } = get();

    try {
      const payload = {
        name: workflowData.name || activeWorkflow?.name || 'Untitled Automation',
        description: workflowData.description || activeWorkflow?.description || '',
        status: workflowData.status || activeWorkflow?.status || 'draft',
        triggerConfig: workflowData.triggerConfig || activeWorkflow?.triggerConfig || { type: 'manual' },
        tags: workflowData.tags || activeWorkflow?.tags || ['Custom'],
        nodes,
        edges,
      };

      let response;
      if (activeWorkflow?._id || activeWorkflow?.id) {
        const id = activeWorkflow._id || activeWorkflow.id;
        response = await api.put(`/workflows/${id}`, payload);
      } else {
        response = await api.post('/workflows', payload);
      }

      set({ activeWorkflow: response.data, isSaving: false });
      return response.data;
    } catch (err) {
      set({ isSaving: false, error: err.message || 'Failed to save workflow.' });
      throw err;
    }
  },

  executeActiveWorkflow: async (inputs = {}) => {
    const { activeWorkflow } = get();
    if (!activeWorkflow?._id && !activeWorkflow?.id) {
      throw new Error('Please save the workflow first before executing.');
    }

    set({ isExecuting: true, error: null });
    const id = activeWorkflow._id || activeWorkflow.id;

    try {
      const response = await api.post(`/workflows/${id}/execute`, { inputs });
      const executionId = response.data.executionId;
      set({ isExecuting: false, activeExecutionId: executionId });
      return executionId;
    } catch (err) {
      set({ isExecuting: false, error: err.message || 'Execution failed.' });
      throw err;
    }
  },

  generateFromPrompt: async (prompt) => {
    set({ isGenerating: true, error: null });
    try {
      const response = await api.post('/workflows/generate', { prompt });
      const generated = response.data;

      set({
        activeWorkflow: {
          name: generated.name,
          description: generated.description,
          tags: generated.tags,
          triggerConfig: generated.triggerConfig,
        },
        nodes: generated.nodes || [],
        edges: generated.edges || [],
        selectedNode: null,
        isGenerating: false,
      });

      return generated;
    } catch (err) {
      set({ isGenerating: false, error: err.message || 'Workflow generation failed.' });
      throw err;
    }
  },
}));

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
