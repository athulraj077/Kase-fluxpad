import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../Components/axiosInstance';
import { io } from 'socket.io-client';
import html2pdf from 'html2pdf.js';
import Lognav from './Lognav';
import Toolbar from './Toolbar';
import './DocumentEditor.css';

const socket = io('http://localhost:5000');

export default function DocumentEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doc, setDoc] = useState({ title: '', content: '' });
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const chatMessagesRef = useRef(null);
  const editorRef = useRef(null);

  const senderId = sessionStorage.getItem('userId');
  const token = sessionStorage.getItem('token');

  useEffect(() => {
    socket.on('connect', () => console.log('✅ Connected:', socket.id));
  }, []);

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const res = await axios.get(`/documents/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDoc(res.data);

        if (editorRef.current) {
          editorRef.current.innerHTML = res.data.content;
        }

        setHistory([res.data.content]);
        setHistoryIndex(0);
        socket.emit('joinDocument', id);
      } catch (err) {
        console.error('❌ Error fetching document:', err);
      }
    };

    fetchDocument();

    socket.on('receiveUpdate', (updatedDoc) => {
      setDoc(updatedDoc);
      if (editorRef.current && editorRef.current.innerHTML !== updatedDoc.content) {
        editorRef.current.innerHTML = updatedDoc.content;
      }
    });

    return () => socket.off('receiveUpdate');
  }, [id, token]);

  const updateHistory = (newContent) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newContent);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    const updated = { ...doc, title: newTitle };
    setDoc(updated);
    socket.emit('documentUpdate', { documentId: id, ...updated });
  };

  const handleContentInput = (e) => {
    const newContent = e.target.innerHTML;
    const updated = { ...doc, content: newContent };
    setDoc(prev => ({ ...prev, content: newContent }));
    updateHistory(newContent);
    socket.emit('documentUpdate', { documentId: id, ...updated });
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const newContent = history[newIndex];
      const updated = { ...doc, content: newContent };
      setDoc(updated);
      if (editorRef.current) {
        editorRef.current.innerHTML = newContent;
      }
      socket.emit('documentUpdate', { documentId: id, ...updated });
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const newContent = history[newIndex];
      const updated = { ...doc, content: newContent };
      setDoc(updated);
      if (editorRef.current) {
        editorRef.current.innerHTML = newContent;
      }
      socket.emit('documentUpdate', { documentId: id, ...updated });
    }
  };

  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
      handleContentInput({ target: editorRef.current });
    }
  };

  const applyFormat = (command) => {
    execCommand(command);
  };

  const handleFontChange = (fontFamily) => {
    execCommand('fontName', fontFamily);
  };

  // Improved Font Size Handling
  const handleFontSizeChange = (fontSize) => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);

    if (!selection.isCollapsed) {
      // Create a span with the new font size
      const span = document.createElement('span');
      span.style.fontSize = fontSize;

      try {
        const contents = range.extractContents();
        span.appendChild(contents);
        range.insertNode(span);

        // Restore selection
        selection.removeAllRanges();
        const newRange = document.createRange();
        newRange.selectNodeContents(span);
        selection.addRange(newRange);
      } catch (e) {
        console.error("Could not apply font size:", e);
      }
    }

    if (editorRef.current) {
      editorRef.current.focus();
      handleContentInput({ target: editorRef.current });
    }
  };

  const handleInsertImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target.result;
        if (editorRef.current) {
          editorRef.current.focus();
          document.execCommand('insertImage', false, imageUrl);
          handleContentInput({ target: editorRef.current });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInsertHR = () => {
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHorizontalRule', false, null);
      handleContentInput({ target: editorRef.current });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/documents/${id}`, doc, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('✅ Document saved successfully.');
      navigate('/home');
    } catch (err) {
      console.error('❌ Save failed:', err);
      alert('Failed to save the document.');
    }
  };

  const handleExportPDF = () => {
    const element = document.createElement('div');
    element.innerHTML = `<h1>${doc.title}</h1><div>${doc.content}</div>`;

    const opt = {
      margin: 1,
      filename: `${doc.title || 'document'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get(`/chat/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessages(res.data);
      } catch (err) {
        console.error('❌ Failed to load messages:', err);
      }
    };

    fetchMessages();
    socket.on('receiveMessage', (msg) => setMessages((prev) => [...prev, msg]));
    return () => socket.off('receiveMessage');
  }, [id, token]);

  const handleSend = () => {
    if (!senderId || !message.trim()) return;
    socket.emit('sendMessage', { documentId: id, message, senderId });
    setMessage('');
  };

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages]);

  const handleNew = () => {
    const updated = { ...doc, title: '', content: '' };
    setDoc(updated);
    if (editorRef.current) editorRef.current.innerHTML = '';
    setHistory(['']);
    setHistoryIndex(0);
    socket.emit('documentUpdate', { documentId: id, ...updated });
  };

  const handleOpen = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;
        const formattedContent = content.replace(/\n/g, '<br>');

        const updated = { ...doc, content: formattedContent };
        setDoc(updated);
        if (editorRef.current) editorRef.current.innerHTML = formattedContent;
        updateHistory(formattedContent);
        socket.emit('documentUpdate', { documentId: id, ...updated });
      };
      reader.readAsText(file);
    }
  };

  const handleSave = () => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = doc.content;
    const textContent = tempDiv.innerText || tempDiv.textContent;

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title || 'document'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>${doc.title || 'Document'}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            img { max-width: 100%; }
          </style>
        </head>
        <body>
          <h1>${doc.title || 'Untitled'}</h1>
          <div>${doc.content}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleCut = () => {
    document.execCommand('cut');
    if (editorRef.current) handleContentInput({ target: editorRef.current });
  };

  const handleCopy = () => {
    document.execCommand('copy');
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      document.execCommand('insertText', false, text);
      if (editorRef.current) handleContentInput({ target: editorRef.current });
    } catch (err) {
      alert('Please use Ctrl+V to paste.');
    }
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`editor-page ${isFullscreen ? 'fullscreen' : ''}`}>
      <Lognav />
      <Toolbar
        onUndo={handleUndo}
        onRedo={handleRedo}
        onNew={handleNew}
        onOpen={handleOpen}
        onSave={handleSave}
        onPrint={handlePrint}
        onCut={handleCut}
        onCopy={handleCopy}
        onPaste={handlePaste}
        onFontChange={handleFontChange}
        onFontSizeChange={handleFontSizeChange}
        onInsertImage={handleInsertImage}
        onInsertHR={handleInsertHR}
        onFullscreen={handleFullscreen}
        isFullscreen={isFullscreen}
        textareaRef={editorRef}
      />
      <main className="editor-container">
        <section className="editor-pane">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h2 className="section-title" style={{ marginBottom: 0 }}>Flux Docs</h2>
            <button
              type="button"
              className="btn accent exp-btn"
              onClick={handleExportPDF}
              style={{ padding: '10px 20px', fontSize: '0.9rem' }}
            >
              Export PDF
            </button>
          </div>

          <form onSubmit={handleSubmit} className="editor-form">
            <input
              name="title"
              value={doc.title}
              onChange={handleTitleChange}
              className="input title-input"
              placeholder="Document Title"
              required
            />

            <div
              ref={editorRef}
              className="editor-content"
              contentEditable
              onInput={handleContentInput}
              placeholder="Start writing..."
              suppressContentEditableWarning={true}
            />

            <button type="submit" className="btn primary save-btn">Save</button>
          </form>
        </section>

        <section className="preview-pane">
          <h3 className="preview-title"></h3>
          <p className="preview-content"></p>

          <div className="chat-block">
            <h2 className="section-title">💬 Chat</h2>
            <div className="chat-messages" ref={chatMessagesRef}>
              {messages.map((msg) => (
                <div key={msg._id} className="chat-message">
                  <strong className="chat-user">{msg.sender?.name || 'Anonymous'}:</strong>
                  <span className="chat-text"> {msg.message}</span>
                </div>
              ))}
            </div>
            <div className="chat-input-row">
              <input
                type="text"
                className="input chat-input"
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <button className="btn accent chat-send-btn" onClick={handleSend}>Send</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
