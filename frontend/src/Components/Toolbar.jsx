import React, { useState, useRef } from 'react';
import {
    FileText, FolderOpen, Save, Printer, Scissors, Copy, Clipboard,
    Pin, Undo2, Redo2, Upload, Maximize2, Minimize2, Minus,
    Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify
} from 'lucide-react';
import './Toolbar.css';

const Toolbar = ({
    onUndo,
    onRedo,
    onNew,
    onOpen,
    onSave,
    onPrint,
    onCut,
    onCopy,
    onPaste,
    onFontChange,
    onFontSizeChange,
    onInsertImage,
    onInsertHR,
    onFullscreen,
    isFullscreen,
    textareaRef
}) => {
    const [activeMenu, setActiveMenu] = useState(null);
    const [isPinned, setIsPinned] = useState(false);
    const fileInputRef = useRef(null);
    const imageInputRef = useRef(null);

    const toggleMenu = (menu) => {
        setActiveMenu(activeMenu === menu ? null : menu);
    };

    const closeMenus = () => {
        setActiveMenu(null);
    };

    const handleFileOpen = () => {
        fileInputRef.current?.click();
        closeMenus();
    };

    const handleImageInsert = () => {
        imageInputRef.current?.click();
        closeMenus();
    };

    const handleNew = () => {
        if (confirm('Are you sure you want to clear the document?')) {
            onNew();
        }
        closeMenus();
    };

    const execCmd = (command) => {
        document.execCommand(command, false, null);
        if (textareaRef.current) textareaRef.current.focus();
    };

    const menuItems = {
        file: [
            { label: 'New', icon: FileText, action: handleNew },
            { label: 'Open...', icon: FolderOpen, action: handleFileOpen },
            { label: 'Save', icon: Save, action: () => { onSave(); closeMenus(); } },
            { label: 'Print', icon: Printer, action: () => { onPrint(); closeMenus(); } }
        ],
        edit: [
            { label: 'Undo', icon: Undo2, action: () => { onUndo(); closeMenus(); } },
            { label: 'Redo', icon: Redo2, action: () => { onRedo(); closeMenus(); } },
            { label: 'Cut', icon: Scissors, action: () => { onCut(); closeMenus(); } },
            { label: 'Copy', icon: Copy, action: () => { onCopy(); closeMenus(); } },
            { label: 'Paste', icon: Clipboard, action: () => { onPaste(); closeMenus(); } }
        ],
        insert: [
            { label: 'Image', icon: Upload, action: handleImageInsert },
            { label: 'Horizontal Line', icon: Minus, action: () => { onInsertHR(); closeMenus(); } }
        ],
        view: [
            {
                label: isFullscreen ? 'Exit Fullscreen' : 'Fullscreen',
                icon: isFullscreen ? Minimize2 : Maximize2,
                action: () => { onFullscreen(); closeMenus(); }
            }
        ],
        help: [
            { label: 'About FluxPad', action: () => { alert('FluxPad - Modern Document Editor'); closeMenus(); } }
        ]
    };

    const fontFamilies = [
        'Arial', 'Helvetica', 'Times New Roman', 'Courier New',
        'Georgia', 'Verdana', 'Comic Sans MS', 'Impact', 'Trebuchet MS'
    ];

    const fontSizes = ['10px', '12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '36px'];

    return (
        <div className="toolbar-container">
            <input
                ref={fileInputRef}
                type="file"
                accept=".txt"
                style={{ display: 'none' }}
                onChange={onOpen}
            />
            <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={onInsertImage}
            />

            {/* Menu Bar */}
            <div className="toolbar-menu-bar">
                {Object.keys(menuItems).map((menu) => (
                    <div key={menu} className="toolbar-menu-item">
                        <button
                            className={`toolbar-menu-button ${activeMenu === menu ? 'active' : ''}`}
                            onClick={() => toggleMenu(menu)}
                        >
                            {menu.charAt(0).toUpperCase() + menu.slice(1)}
                        </button>
                        {activeMenu === menu && (
                            <div className="toolbar-dropdown">
                                {menuItems[menu].map((item, index) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={index}
                                            className="toolbar-dropdown-item"
                                            onClick={item.action}
                                        >
                                            {Icon && <Icon size={16} />}
                                            <span>{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Icon Toolbar */}
            <div className="toolbar-icons">
                <div className="toolbar-group">
                    <button className="toolbar-icon-btn" onClick={handleNew} title="New File">
                        <FileText size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={handleFileOpen} title="Open">
                        <FolderOpen size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={onSave} title="Save">
                        <Save size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={onPrint} title="Print">
                        <Printer size={18} />
                    </button>
                </div>

                <div className="toolbar-divider"></div>

                <div className="toolbar-group">
                    <button className="toolbar-icon-btn" onClick={onCut} title="Cut">
                        <Scissors size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={onCopy} title="Copy">
                        <Copy size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={onPaste} title="Paste">
                        <Clipboard size={18} />
                    </button>
                </div>

                <div className="toolbar-divider"></div>

                <div className="toolbar-group">
                    <button
                        className={`toolbar-icon-btn ${isPinned ? 'active' : ''}`}
                        onClick={() => setIsPinned(!isPinned)}
                        title={isPinned ? 'Unpin' : 'Pin'}
                    >
                        <Pin size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={onUndo} title="Undo">
                        <Undo2 size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={onRedo} title="Redo">
                        <Redo2 size={18} />
                    </button>
                </div>

                <div className="toolbar-divider"></div>

                {/* Formatting Group */}
                <div className="toolbar-group">
                    <button className="toolbar-icon-btn" onClick={() => execCmd('bold')} title="Bold">
                        <Bold size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={() => execCmd('italic')} title="Italic">
                        <Italic size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={() => execCmd('underline')} title="Underline">
                        <Underline size={18} />
                    </button>
                </div>

                <div className="toolbar-divider"></div>

                {/* Alignment Group */}
                <div className="toolbar-group">
                    <button className="toolbar-icon-btn" onClick={() => execCmd('justifyLeft')} title="Align Left">
                        <AlignLeft size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={() => execCmd('justifyCenter')} title="Align Center">
                        <AlignCenter size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={() => execCmd('justifyRight')} title="Align Right">
                        <AlignRight size={18} />
                    </button>
                    <button className="toolbar-icon-btn" onClick={() => execCmd('justifyFull')} title="Justify">
                        <AlignJustify size={18} />
                    </button>
                </div>

                <div className="toolbar-divider"></div>

                <div className="toolbar-group">
                    <select
                        className="toolbar-select"
                        onChange={(e) => onFontChange(e.target.value)}
                        defaultValue="Arial"
                    >
                        {fontFamilies.map((font) => (
                            <option key={font} value={font}>
                                {font}
                            </option>
                        ))}
                    </select>

                    <select
                        className="toolbar-select toolbar-select-small"
                        onChange={(e) => onFontSizeChange(e.target.value)}
                        defaultValue="16px"
                    >
                        {fontSizes.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="toolbar-divider"></div>

                <div className="toolbar-group">
                    <button
                        className="toolbar-icon-btn"
                        onClick={onFullscreen}
                        title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                    >
                        {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                    </button>
                </div>
            </div>

            {activeMenu && <div className="toolbar-overlay" onClick={closeMenus}></div>}
        </div>
    );
};

export default Toolbar;
