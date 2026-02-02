document.addEventListener('DOMContentLoaded', () => {
    const nodesLayer = document.getElementById('nodes-layer');
    const svgLayer = document.getElementById('connections-layer');
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const brandUploadBtn = document.getElementById('brand-upload');
    const brandFileInput = document.getElementById('brand-file');
    const brandPhoto = document.getElementById('brand-photo');
    const infoPanel = document.getElementById('info-panel');
    const infoTitle = document.getElementById('info-title');
    const infoDesc = document.getElementById('info-desc');

    // Modern Configuration
    const CONFIG = {
        nodeWidth: 180,
        nodeHeight: 70,
        verticalGap: 110,
        horizontalGap: 300,
        startX: 600, // Center of 1200px container
        startY: 60
    };

    // Node Definitions
    const nodesData = [
        { id: 'fpn', label: 'FPN Input', type: 'rounded', x: CONFIG.startX, y: CONFIG.startY, desc: 'Entri Data Awal untuk Sistem FPN' },
        { id: 'gr', label: 'GR Relokasi', type: 'parallelogram', x: CONFIG.startX, y: CONFIG.startY + CONFIG.verticalGap, desc: 'Proses Relokasi Penerimaan Barang' },
        
        // Branches
        { id: 'inbound', label: 'Inbound', type: 'rect', x: CONFIG.startX + CONFIG.horizontalGap, y: CONFIG.startY + CONFIG.verticalGap, desc: 'Proses Finish Good Masuk' },
        { id: 'forklift_group', label: 'Forklift Group', type: 'rect', x: CONFIG.startX + CONFIG.horizontalGap * 1.8, y: CONFIG.startY + CONFIG.verticalGap, desc: 'Penugasan oleh Forklift Shift' },
        
        { id: 'outbound', label: 'Outbound', type: 'rect', x: CONFIG.startX + CONFIG.horizontalGap, y: CONFIG.startY + CONFIG.verticalGap * 2, desc: 'Proses Finish Good Keluar' },
        { id: 'forklift_nonshift', label: 'Forklift Non-Shift', type: 'rect', x: CONFIG.startX + CONFIG.horizontalGap * 1.8, y: CONFIG.startY + CONFIG.verticalGap * 2, desc: 'Penugasan oleh Forklift Non-Shift' },
        
        // Main flow
        { id: 'save_db', label: 'Save Database', type: 'rect', x: CONFIG.startX, y: CONFIG.startY + CONFIG.verticalGap * 2.5, desc: 'Menyimpan data transaksi ke dalam Database' },
        { id: 'update_storage', label: 'Update Storage', type: 'rect', x: CONFIG.startX, y: CONFIG.startY + CONFIG.verticalGap * 3.5, desc: 'Update tingkat persediaan di gudang' },
        { id: 'upload_fpn', label: 'Upload Data FPN', type: 'rect', x: CONFIG.startX, y: CONFIG.startY + CONFIG.verticalGap * 4.5, desc: 'Sinkronisasi data dengan sistem FPN' },
        { id: 'output', label: 'Output Generation', type: 'parallelogram', x: CONFIG.startX, y: CONFIG.startY + CONFIG.verticalGap * 5.5, desc: 'Menyusun Laporan dan Dokumen Akhir' },
        { id: 'dashboard_main', label: 'Dashboard', type: 'rect', x: CONFIG.startX, y: CONFIG.startY + CONFIG.verticalGap * 6.5, desc: 'Memvisualisasikan data pada dashboard utama' },
        
        // Bottom split
        { id: 'storage', label: 'Storage View', type: 'rect', x: CONFIG.startX - 150, y: CONFIG.startY + CONFIG.verticalGap * 7.8, desc: 'Tampilan kapasitas penyimpanan terperinci' },
        { id: 'dashboard_sub', label: 'Tracecibility', type: 'rect', x: CONFIG.startX + 150, y: CONFIG.startY + CONFIG.verticalGap * 7.8, desc: 'History Inbound / Outbound Finish Good' }
    ];

    // Connection Definitions
    const connectionsData = [
        { from: 'fpn', to: 'gr' },
        { from: 'gr', to: 'inbound', type: 'elbow-right' }, 
        { from: 'inbound', to: 'forklift_group' },
        { from: 'gr', to: 'outbound', type: 'elbow-right-down' },
        { from: 'outbound', to: 'forklift_nonshift' },
        { from: 'gr', to: 'save_db' },
        { from: 'save_db', to: 'update_storage' },
        { from: 'update_storage', to: 'upload_fpn' },
        { from: 'upload_fpn', to: 'output' },
        { from: 'output', to: 'dashboard_main' },
        { from: 'dashboard_main', to: 'storage', type: 'elbow-down-left' },
        { from: 'dashboard_main', to: 'dashboard_sub', type: 'elbow-down-right' }
    ];

    const nodeElements = {};
    const pathElements = []; // Store path objects for animation

    // 1. Create Nodes
    function createNode(node) {
        const el = document.createElement('div');
        el.classList.add('node', `shape-${node.type}`);
        el.id = node.id;
        el.style.width = `${CONFIG.nodeWidth}px`;
        el.style.height = `${CONFIG.nodeHeight}px`;
        el.style.left = `${node.x - CONFIG.nodeWidth / 2}px`;
        el.style.top = `${node.y - CONFIG.nodeHeight / 2}px`;
        
        const content = document.createElement('div');
        content.classList.add('content');
        content.innerText = node.label;
        el.appendChild(content);

        // Interaction
        el.addEventListener('click', () => {
            showInfo(node);
        });
        
        return el;
    }

    function showInfo(node) {
        infoTitle.innerText = node.label;
        infoDesc.innerText = node.desc;
        infoPanel.classList.remove('hidden');
        
        // Highlight selection
        Object.values(nodeElements).forEach(e => e.style.transform = 'scale(1)');
        nodeElements[node.id].style.transform = 'scale(1.05)';
    }

    // 2. Path Logic
    function getPathD(source, target, type) {
        const sx = source.x;
        const sy = source.y + CONFIG.nodeHeight / 2; // Bottom center default
        const tx = target.x;
        const ty = target.y - CONFIG.nodeHeight / 2; // Top center default

        if (type === 'elbow-right') {
            const startX = source.x + CONFIG.nodeWidth / 2;
            const startY = source.y;
            const endX = target.x - CONFIG.nodeWidth / 2;
            const endY = target.y;
            const midX = startX + (endX - startX) / 2;
            return `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;
        }
        
        if (type === 'elbow-right-down') {
             const startX = source.x + CONFIG.nodeWidth / 2;
             const startY = source.y; 
             const endX = target.x - CONFIG.nodeWidth / 2;
             const endY = target.y;
             // Go right, then down
             const midX = startX + 40; // Small offset right
             return `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;
        }

        if (type === 'elbow-down-left') {
            const midY = sy + (ty - sy) / 2;
            return `M ${sx} ${sy} L ${sx} ${midY} L ${tx} ${midY} L ${tx} ${ty}`;
        }
        
        if (type === 'elbow-down-right') {
            const midY = sy + (ty - sy) / 2;
            return `M ${sx} ${sy} L ${sx} ${midY} L ${tx} ${midY} L ${tx} ${ty}`;
        }

        // Horizontal
        if (source.y === target.y) {
             const startX = source.x + CONFIG.nodeWidth / 2;
             const endX = target.x - CONFIG.nodeWidth / 2;
             return `M ${startX} ${source.y} L ${endX} ${target.y}`;
        }

        // Default straight down
        return `M ${sx} ${sy} L ${tx} ${ty}`;
    }

    // 3. Render
    nodesData.forEach(node => {
        const el = createNode(node);
        nodesLayer.appendChild(el);
        nodeElements[node.id] = el;
    });

    connectionsData.forEach((conn) => {
        const sourceNode = nodesData.find(n => n.id === conn.from);
        const targetNode = nodesData.find(n => n.id === conn.to);
        
        if (sourceNode && targetNode) {
            const d = getPathD(sourceNode, targetNode, conn.type);
            
            // 1. Base Line (Always visible)
            const basePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            basePath.setAttribute('d', d);
            svgLayer.appendChild(basePath);
            
            // 2. Animation Line (Overlay, initially hidden)
            const animPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            animPath.setAttribute('d', d);
            animPath.classList.add('flow-path');
            svgLayer.appendChild(animPath);
            
            pathElements.push({
                element: animPath,
                sourceId: conn.from,
                targetId: conn.to,
                length: animPath.getTotalLength()
            });
        }
    });

    // 4. Animation Sequence
    async function runAnimation() {
        startBtn.disabled = true;
        
        // Reset
        pathElements.forEach(p => {
            p.element.style.opacity = '0';
            p.element.style.transition = 'none';
            p.element.style.strokeDasharray = p.length;
            p.element.style.strokeDashoffset = p.length;
        });
        Object.values(nodeElements).forEach(el => el.classList.remove('active-node', 'visited'));

        // Define Sequence (Groups of parallel actions)
        const sequence = [
            ['fpn'],
            ['gr'],
            ['inbound', 'outbound', 'save_db'],
            ['forklift_group', 'forklift_nonshift', 'update_storage'],
            ['upload_fpn'],
            ['output'],
            ['dashboard_main'],
            ['storage', 'dashboard_sub']
        ];

        // Activate Start
        highlightNode('fpn');
        await wait(500);

        // Iterate through levels
        for (let i = 0; i < sequence.length - 1; i++) {
            const currentLevelNodes = sequence[i];
            const nextLevelNodes = sequence[i+1];
            
            // Find all connections from current level to next level
            const activeConnections = [];
            
            // This logic assumes nextLevelNodes are directly connected to currentLevelNodes
            // We need to match specific pairs based on connectionsData
            
            // Better approach: For each node in current level, find its outgoing connections
            // that lead to nodes in the NEXT logical step (or just any outgoing)
            
            const promises = [];
            
            currentLevelNodes.forEach(sourceId => {
                // Find connections where this source goes to a target in the next level?
                // Or simply find ALL outgoing connections from this active source
                // But we must be careful not to animate paths that shouldn't happen yet.
                // Given the flow is directed, we can just look for connections starting from sourceId
                
                const outgoingPaths = pathElements.filter(p => p.sourceId === sourceId);
                
                outgoingPaths.forEach(pathObj => {
                    // Check if target is in the next level (or eventually downstream? 
                    // No, strictly next step for visual flow)
                    // Actually, let's just animate all outgoing paths from currently active nodes
                    // provided their target hasn't been visited yet in this run?
                    // Simplified: Use the structure we defined in previous turn which was explicit.
                    
                    // Let's filter: animate path ONLY if target is in nextLevelNodes
                    if (nextLevelNodes.includes(pathObj.targetId)) {
                        promises.push(animatePath(pathObj));
                    }
                });
            });
            
            if (promises.length > 0) {
                await Promise.all(promises);
                nextLevelNodes.forEach(id => highlightNode(id));
                await wait(300); // Pause at node
            }
        }
        
        startBtn.disabled = false;
    }

    function animatePath(pathObj) {
        return new Promise(resolve => {
            const el = pathObj.element;
            el.style.opacity = '1';
            el.style.strokeDashoffset = pathObj.length;
            
            // Force Reflow
            el.getBoundingClientRect();
            
            el.style.transition = 'stroke-dashoffset 0.8s ease-in-out';
            el.style.strokeDashoffset = '0';
            
            el.addEventListener('transitionend', () => {
                resolve();
            }, { once: true });
        });
    }

    function highlightNode(id) {
        const el = nodeElements[id];
        if (el) {
            el.classList.add('active-node');
            // Add a small pop effect
            el.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(1.1)' },
                { transform: 'scale(1)' }
            ], { duration: 300 });
        }
    }

    function wait(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    startBtn.addEventListener('click', runAnimation);
    
    resetBtn.addEventListener('click', () => {
        pathElements.forEach(p => {
            p.element.style.opacity = '0';
            p.element.style.transition = 'none';
        });
        Object.values(nodeElements).forEach(el => {
            el.classList.remove('active-node');
            el.style.transform = 'scale(1)';
        });
        infoPanel.classList.add('hidden');
    });

    function setBrandPhotoFromFile(file) {
        const reader = new FileReader();
        reader.onload = e => {
            brandPhoto.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    brandUploadBtn.addEventListener('click', () => {
        brandFileInput.click();
    });

    brandFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) setBrandPhotoFromFile(file);
    });

    const brandWrap = document.querySelector('.brand-photo-wrap');
    brandWrap.addEventListener('dragover', (e) => {
        e.preventDefault();
        brandWrap.style.boxShadow = '0 0 0 4px rgba(230,0,18,0.2)';
    });
    brandWrap.addEventListener('dragleave', () => {
        brandWrap.style.boxShadow = '';
    });
    brandWrap.addEventListener('drop', (e) => {
        e.preventDefault();
        brandWrap.style.boxShadow = '';
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) setBrandPhotoFromFile(file);
    });
});
