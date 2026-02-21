import React, { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  ReactFlowInstance,
  Connection,
  NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { CanvasTable, DatabaseTable, Report, Join, Filter } from '../types';
import JoinModal from './JoinModal';
import FilterModal from './FilterModal';
import TableNode from './TableNode';
import styles from './Canvas.module.css';

interface CanvasProps {
  report: Report;
  onReportChange: (report: Report) => void;
  readonly?: boolean;
  allTables?: DatabaseTable[];
}

const CanvasComponent: React.FC<CanvasProps> = ({ 
  report, 
  onReportChange, 
  readonly = false,
  allTables = []
}) => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = React.useState<ReactFlowInstance | null>(null);
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(null);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedTableForFilter, setSelectedTableForFilter] = useState<string | null>(null);

  // Define custom node types
  const nodeTypes: NodeTypes = useMemo(() => ({ tableNode: TableNode }), []);

  // Convert report tables to React Flow nodes
  const createNode = useCallback((table: CanvasTable): Node => {
    const tableFilters = report.filters.filter((f) => f.tableId === table.id);
    
    return {
      id: table.id,
      type: 'tableNode',
      position: table.position,
      data: {
        tableName: table.tableName,
        selectedColumns: table.selectedColumns,
        filters: tableFilters,
        onAddFilter: () => {
          setSelectedTableForFilter(table.id);
          setIsFilterModalOpen(true);
        },
        onRemove: () => {
          // Remove table and related joins/filters
          const updatedReport: Report = {
            ...report,
            tables: report.tables.filter((t) => t.id !== table.id),
            joins: report.joins.filter((j) => j.leftTableId !== table.id && j.rightTableId !== table.id),
            filters: report.filters.filter((f) => f.tableId !== table.id),
          };
          onReportChange(updatedReport);
        },
        readonly,
      },
    };
  }, [report, onReportChange, readonly]);

  const initialNodes: Node[] = (report.tables || []).map(createNode);

  // Convert report joins to React Flow edges
  const initialEdges: Edge[] = (report.joins || []).map((join) => ({
    id: join.id,
    source: join.leftTableId,
    target: join.rightTableId,
    label: `${join.joinType} JOIN`,
    type: 'smoothstep',
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync nodes when report changes
  useEffect(() => {
    const updatedNodes: Node[] = (report.tables || []).map(createNode);
    setNodes(updatedNodes);
  }, [report.tables, report.filters, setNodes, createNode]);

  // Sync edges when report joins change
  useEffect(() => {
    const updatedEdges: Edge[] = (report.joins || []).map((join) => ({
      id: join.id,
      source: join.leftTableId,
      target: join.rightTableId,
      label: `${join.joinType} JOIN`,
      type: 'smoothstep',
    }));
    setEdges(updatedEdges);
  }, [report.joins, setEdges]);

  // Update report when nodes change (position updates)
  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChange(changes);
      
      // Check if any nodes were removed
      const removedNodes = changes.filter((change: any) => change.type === 'remove');
      if (removedNodes.length > 0) {
        const removedIds = removedNodes.map((change: any) => change.id);
        const updatedReport: Report = {
          ...report,
          tables: (report.tables || []).filter((t) => !removedIds.includes(t.id)),
          joins: (report.joins || []).filter((j) => !removedIds.includes(j.leftTableId) && !removedIds.includes(j.rightTableId)),
          filters: (report.filters || []).filter((f) => !removedIds.includes(f.tableId)),
        };
        onReportChange(updatedReport);
        return;
      }
      
      // Update report with new positions for position changes
      const positionChanges = changes.filter((change: any) => change.type === 'position' && change.position);
      if (positionChanges.length > 0) {
        const updatedTables = (report.tables || []).map((table) => {
          const posChange = positionChanges.find((change: any) => change.id === table.id);
          if (posChange && posChange.position) {
            return {
              ...table,
              position: posChange.position,
            };
          }
          return table;
        });

        onReportChange({
          ...report,
          tables: updatedTables,
        });
      }
    },
    [report, onReportChange, onNodesChange]
  );

  // Handle drop event to add tables to canvas
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (readonly || !reactFlowInstance) return;

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!reactFlowBounds) return;

      const tableData = event.dataTransfer.getData('application/json');
      if (!tableData) return;

      const table: DatabaseTable = JSON.parse(tableData);

      // Convert screen coordinates to flow coordinates
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      // Create new canvas table
      const newCanvasTable: CanvasTable = {
        id: `table-${Date.now()}`,
        tableName: table.name,
        position,
        selectedColumns: table.columns.map((col) => col.name),
      };

      // Add to report
      const updatedReport: Report = {
        ...report,
        tables: [...(report.tables || []), newCanvasTable],
      };

      onReportChange(updatedReport);

      // Add node to React Flow
      const newNode = createNode(newCanvasTable);
      setNodes((nds) => [...nds, newNode]);
    },
    [reactFlowInstance, report, onReportChange, readonly, setNodes, createNode]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }, []);

  // Handle connection between nodes (join creation)
  const onConnect = useCallback(
    (connection: Connection) => {
      if (readonly) return;
      
      // Store the pending connection and open modal
      setPendingConnection(connection);
      setIsJoinModalOpen(true);
    },
    [readonly]
  );

  // Handle join save from modal
  const handleJoinSave = useCallback(
    (join: Join) => {
      const updatedReport: Report = {
        ...report,
        joins: [...(report.joins || []), join],
      };
      onReportChange(updatedReport);
      setPendingConnection(null);
    },
    [report, onReportChange]
  );

  // Handle modal close
  const handleJoinModalClose = useCallback(() => {
    setIsJoinModalOpen(false);
    setPendingConnection(null);
  }, []);

  // Handle filter save from modal
  const handleFilterSave = useCallback(
    (filter: Filter) => {
      const updatedReport: Report = {
        ...report,
        filters: [...(report.filters || []), filter],
      };
      onReportChange(updatedReport);
      setSelectedTableForFilter(null);
    },
    [report, onReportChange]
  );

  // Handle filter modal close
  const handleFilterModalClose = useCallback(() => {
    setIsFilterModalOpen(false);
    setSelectedTableForFilter(null);
  }, []);

  return (
    <div className={styles.canvasContainer} ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setReactFlowInstance}
        fitView
        nodesDraggable={!readonly}
        nodesConnectable={!readonly}
        elementsSelectable={!readonly}
        nodesFocusable={!readonly}
        edgesFocusable={!readonly}
        deleteKeyCode="Delete"
        connectionMode="loose"
        snapToGrid={true}
        snapGrid={[15, 15]}
      >
        <Controls />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
      </ReactFlow>
      {(report.tables || []).length > 0 && (report.tables || []).length < 2 && (
        <div className={styles.hint}>
          💡 Tip: Add another table and drag from the right handle (●) to create a JOIN
        </div>
      )}
      {(report.tables || []).length === 0 && (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🗂️</div>
          <p className={styles.emptyTitle}>
            Drag tables from the sidebar to start building your report
          </p>
          <div className={styles.instructions}>
            <div className={styles.instructionItem}>
              <span className={styles.instructionIcon}>🔗</span>
              <span className={styles.instructionText}>
                <strong>Join Tables:</strong> Drag from the right handle (●) of one table to the left handle (●) of another
              </span>
            </div>
            <div className={styles.instructionItem}>
              <span className={styles.instructionIcon}>🔍</span>
              <span className={styles.instructionText}>
                <strong>Add Filter:</strong> Click the 🔍 button on any table header
              </span>
            </div>
            <div className={styles.instructionItem}>
              <span className={styles.instructionIcon}>✕</span>
              <span className={styles.instructionText}>
                <strong>Remove Table:</strong> Click the ✕ button or select table and press Delete key
              </span>
            </div>
          </div>
        </div>
      )}
      {pendingConnection && (
        <JoinModal
          isOpen={isJoinModalOpen}
          onClose={handleJoinModalClose}
          onSave={handleJoinSave}
          sourceTableId={pendingConnection.source || ''}
          targetTableId={pendingConnection.target || ''}
          tables={report.tables || []}
          allTables={allTables}
        />
      )}
      {selectedTableForFilter && (
        <FilterModal
          isOpen={isFilterModalOpen}
          onClose={handleFilterModalClose}
          onSave={handleFilterSave}
          tableId={selectedTableForFilter}
          tables={report.tables || []}
          allTables={allTables}
        />
      )}
    </div>
  );
};

// Wrap with ReactFlowProvider
const Canvas: React.FC<CanvasProps> = (props) => (
  <ReactFlowProvider>
    <CanvasComponent {...props} />
  </ReactFlowProvider>
);

export default Canvas;
