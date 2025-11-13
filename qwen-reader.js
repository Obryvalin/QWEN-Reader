// Enhanced Qwen Chat Reader JavaScript

class ChatReader {
    constructor() {
        this.fileInput = document.getElementById('fileInput');
        this.fileName = document.getElementById('fileName');
        this.welcomeScreen = document.getElementById('welcomeScreen');
        this.chatContainer = document.getElementById('chatContainer');
        this.messagesContainer = document.getElementById('messagesContainer');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.clearBtn = document.getElementById('clearBtn');
        this.scrollToTopBtn = document.getElementById('scrollToTopBtn');
        
        // Search elements
        this.searchBtn = document.getElementById('searchBtn');
        this.searchPanel = document.getElementById('searchPanel');
        this.searchInput = document.getElementById('searchInput');
        this.searchClearBtn = document.getElementById('searchClearBtn');
        this.caseSensitive = document.getElementById('caseSensitive');
        this.wholeWords = document.getElementById('wholeWords');
        this.useRegex = document.getElementById('useRegex');
        this.searchResultsCount = document.getElementById('searchResultsCount');
        this.prevResult = document.getElementById('prevResult');
        this.nextResult = document.getElementById('nextResult');
        
        // TOC elements
        this.tocBtn = document.getElementById('tocBtn');
        this.tocSidebar = document.getElementById('tocSidebar');
        this.tocContent = document.getElementById('tocContent');
        this.tocCloseBtn = document.getElementById('tocCloseBtn');
        this.chatContentWrapper = document.querySelector('.chat-content-wrapper');
        
        // Search state
        this.searchResults = [];
        this.currentSearchIndex = -1;
        this.originalContent = new Map();
        
        // TOC state
        this.tocItems = [];
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        // File input change event
        this.fileInput.addEventListener('change', (event) => {
            this.handleFileSelect(event);
        });
        
        // Clear button event
        this.clearBtn.addEventListener('click', () => {
            this.clearChat();
        });
        
        // Scroll to top button event
        this.scrollToTopBtn.addEventListener('click', () => {
            this.scrollToTop();
        });
        
        // Search functionality
        this.setupSearchEventListeners();
        
        // TOC functionality
        this.setupTOCEventListeners();
        
        // Drag and drop functionality
        this.setupDragAndDrop();
    }
    
    setupDragAndDrop() {
        const dropZone = document.body;
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, this.preventDefaults, false);
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, this.highlight.bind(this), false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, this.unhighlight.bind(this), false);
        });
        
        dropZone.addEventListener('drop', this.handleDrop.bind(this), false);
    }
    
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    highlight() {
        document.body.style.backgroundColor = 'rgba(37, 99, 235, 0.1)';
    }
    
    unhighlight() {
        document.body.style.backgroundColor = '';
    }
    
    handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            this.fileInput.files = files;
            this.handleFileSelect({ target: { files: files } });
        }
    }
    
    async handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Validate file type
        if (!file.name.toLowerCase().endsWith('.json')) {
            this.showError('Please select a JSON file.');
            return;
        }
        
        // Update file name display
        this.fileName.textContent = file.name;
        
        // Show loading spinner
        this.showLoading(true);
        
        try {
            const content = await this.readFile(file);
            const data = JSON.parse(content);
            await this.renderChat(data);
        } catch (error) {
            console.error('Error processing file:', error);
            this.showError('Error parsing JSON file. Please check the file format.');
        } finally {
            this.showLoading(false);
        }
    }
    
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }
    
    async renderChat(data) {
        try {
            // Clear previous messages
            this.messagesContainer.innerHTML = '';
            
            // Extract messages from various possible JSON structures
            let messages = this.extractMessages(data);
            
            if (!messages || messages.length === 0) {
                this.showError('No messages found in the JSON file.');
                return;
            }
            
            // Hide welcome screen and show chat container
            this.welcomeScreen.style.display = 'none';
            this.chatContainer.style.display = 'block';
            
            // Render messages with a slight delay for better UX
            await this.renderMessagesWithDelay(messages);
            
            // Generate table of contents
            this.generateTOC();
            
            // Scroll to bottom
            this.scrollToBottom();
            
        } catch (error) {
            console.error('Error rendering chat:', error);
            this.showError('Error displaying chat messages.');
        }
    }
    
    extractMessages(data) {
        // Handle different JSON structures
        if (Array.isArray(data)) {
            // If data is an array, check first element
            if (data[0] && data[0].chat && data[0].chat.messages) {
                return data[0].chat.messages;
            }
            // If array contains messages directly
            if (data[0] && (data[0].role || data[0].content)) {
                return data;
            }
        }
        
        // If data has messages property directly
        if (data.messages && Array.isArray(data.messages)) {
            return data.messages;
        }
        
        // If data has chat.messages structure
        if (data.chat && data.chat.messages && Array.isArray(data.chat.messages)) {
            return data.chat.messages;
        }
        
        // If data itself is the messages array
        if (data.role || data.content) {
            return [data];
        }
        
        return null;
    }
    
    async renderMessagesWithDelay(messages) {
        for (let i = 0; i < messages.length; i++) {
            const message = messages[i];
            this.createMessageElement(message, i);
            
            // Add small delay for smooth rendering
            if (i % 10 === 0) {
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        }
    }
    
    createMessageElement(message, index) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.style.animationDelay = `${Math.min(index * 0.05, 1)}s`;
        
        // Determine message role
        const role = message.role || (message.sender ? message.sender.toLowerCase() : 'unknown');
        
        if (role === 'user' || role === 'human') {
            messageDiv.classList.add('user');
        } else if (role === 'assistant' || role === 'ai' || role === 'bot') {
            messageDiv.classList.add('assistant');
        }
        
        // Create message content
        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');
        
        // Parse and render markdown content
        const content = message.content || message.text || message.message || 'No content';
        const parsedContent = this.parseMarkdown(content);
        contentDiv.innerHTML = parsedContent;
        
        // Create timestamp
        const timestampSpan = document.createElement('div');
        timestampSpan.classList.add('timestamp');
        
        if (message.timestamp) {
            const date = new Date(message.timestamp);
            timestampSpan.textContent = this.formatTimestamp(date);
        } else if (message.time) {
            timestampSpan.textContent = message.time;
        } else {
            timestampSpan.textContent = `Message ${index + 1}`;
        }
        
        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timestampSpan);
        
        this.messagesContainer.appendChild(messageDiv);
    }
    
    parseMarkdown(text) {
        if (!text) return '';
        
        // Escape HTML to prevent XSS
        let html = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        
        // Parse markdown formatting
        html = html
            // Horizontal rules (--- or more)
            .replace(/^---+$/gm, '<hr>')
            
            // Headers (######, #####, ####, ###, ##, #)
            .replace(/^###### (.*$)/gm, '<h6>$1</h6>')
            .replace(/^##### (.*$)/gm, '<h5>$1</h5>')
            .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
            .replace(/^### (.*$)/gm, '<h3>$1</h3>')
            .replace(/^## (.*$)/gm, '<h2>$1</h2>')
            .replace(/^# (.*$)/gm, '<h1>$1</h1>')
            
            // Bold text (**text** or __text__)
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/__(.*?)__/g, '<strong>$1</strong>')
            
            // Italic text (*text* or _text_)
            .replace(/\*([^*]+)\*/g, '<em>$1</em>')
            .replace(/_([^_]+)_/g, '<em>$1</em>')
            
            // Inline code (`code`)
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            
            // Code blocks (```code```)
            .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
            
            // Strikethrough (~~text~~)
            .replace(/~~(.*?)~~/g, '<del>$1</del>')
            
            // Links [text](url)
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            
            // Unordered lists (- item or * item)
            .replace(/^[\s]*[-*]\s+(.+)$/gm, '<li>$1</li>')
            
            // Ordered lists (1. item)
            .replace(/^[\s]*\d+\.\s+(.+)$/gm, '<li>$1</li>')
            
            // Blockquotes (> text)
            .replace(/^>\s+(.+)$/gm, '<blockquote>$1</blockquote>')
            
            // Line breaks (double newline becomes paragraph break)
            .replace(/\n\n/g, '</p><p>')
            
            // Single line breaks
            .replace(/\n/g, '<br>');
        
        // Wrap list items in proper ul/ol tags
        html = html
            .replace(/(<li>.*<\/li>)/gs, (match) => {
                return `<ul>${match}</ul>`;
            });
        
        // Clean up multiple consecutive ul/ol tags
        html = html
            .replace(/<\/ul>\s*<ul>/g, '')
            .replace(/<\/ol>\s*<ol>/g, '');
        
        // Wrap content in paragraphs if not already wrapped
        if (!html.includes('<p>') && !html.includes('<h1>') && !html.includes('<h2>') && !html.includes('<h3>')) {
            html = `<p>${html}</p>`;
        } else if (html.includes('</p><p>')) {
            html = `<p>${html}</p>`;
        }
        
        // Clean up empty paragraphs
        html = html.replace(/<p><\/p>/g, '');
        
        return html;
    }
    
    formatTimestamp(date) {
        if (isNaN(date.getTime())) {
            return 'Invalid date';
        }
        
        const now = new Date();
        const diffMs = now - date;
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return `Yesterday ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        } else if (diffDays < 7) {
            return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString([], { 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        }
    }
    
    clearChat() {
        this.messagesContainer.innerHTML = '';
        this.chatContainer.style.display = 'none';
        this.welcomeScreen.style.display = 'flex';
        this.fileName.textContent = '';
        this.fileInput.value = '';
        
        // Clear search and TOC state
        this.clearSearch();
        this.hideTOC();
        this.originalContent.clear();
        this.tocItems = [];
    }
    
    scrollToTop() {
        this.messagesContainer.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
    
    scrollToBottom() {
        this.messagesContainer.scrollTo({
            top: this.messagesContainer.scrollHeight,
            behavior: 'smooth'
        });
    }
    
    showLoading(show) {
        this.loadingSpinner.style.display = show ? 'flex' : 'none';
    }
    
    showError(message) {
        // Create a temporary error notification
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ef4444;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `;
        
        errorDiv.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span style="color: #fbbf24; font-size: 1.2em;">⚠</span>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Remove after 5 seconds
        setTimeout(() => {
            errorDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.parentNode.removeChild(errorDiv);
                }
            }, 300);
        }, 5000);
        
        // Add CSS animations if not already present
        if (!document.querySelector('#error-animations')) {
            const style = document.createElement('style');
            style.id = 'error-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    // Search functionality
    setupSearchEventListeners() {
        // Search button toggle
        this.searchBtn.addEventListener('click', () => {
            this.toggleSearchPanel();
        });
        
        // Search input events
        this.searchInput.addEventListener('input', () => {
            this.performSearch();
        });
        
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (e.shiftKey) {
                    this.navigateSearchResults(-1);
                } else {
                    this.navigateSearchResults(1);
                }
            } else if (e.key === 'Escape') {
                this.hideSearchPanel();
            }
        });
        
        // Search clear button
        this.searchClearBtn.addEventListener('click', () => {
            this.clearSearch();
        });
        
        // Search options
        [this.caseSensitive, this.wholeWords, this.useRegex].forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.performSearch();
            });
        });
        
        // Search navigation
        this.prevResult.addEventListener('click', () => {
            this.navigateSearchResults(-1);
        });
        
        this.nextResult.addEventListener('click', () => {
            this.navigateSearchResults(1);
        });
    }
    
    toggleSearchPanel() {
        const isVisible = this.searchPanel.style.display !== 'none';
        if (isVisible) {
            this.hideSearchPanel();
        } else {
            this.showSearchPanel();
        }
    }
    
    showSearchPanel() {
        this.searchPanel.style.display = 'block';
        this.searchInput.focus();
    }
    
    hideSearchPanel() {
        this.searchPanel.style.display = 'none';
        this.clearSearch();
    }
    
    performSearch() {
        const query = this.searchInput.value.trim();
        
        if (!query) {
            this.clearSearchHighlights();
            this.updateSearchResults(0);
            this.searchClearBtn.style.display = 'none';
            return;
        }
        
        this.searchClearBtn.style.display = 'block';
        
        try {
            this.searchResults = [];
            this.currentSearchIndex = -1;
            
            // Clear previous highlights
            this.clearSearchHighlights();
            
            // Build search pattern
            let pattern;
            if (this.useRegex.checked) {
                pattern = new RegExp(query, this.caseSensitive.checked ? 'g' : 'gi');
            } else {
                let escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                if (this.wholeWords.checked) {
                    escapedQuery = `\\b${escapedQuery}\\b`;
                }
                pattern = new RegExp(escapedQuery, this.caseSensitive.checked ? 'g' : 'gi');
            }
            
            // Search through messages
            const messages = this.messagesContainer.querySelectorAll('.message');
            messages.forEach((message, messageIndex) => {
                const contentDiv = message.querySelector('.message-content');
                if (!contentDiv) return;
                
                // Store original content if not already stored
                if (!this.originalContent.has(contentDiv)) {
                    this.originalContent.set(contentDiv, contentDiv.innerHTML);
                }
                
                const originalHTML = this.originalContent.get(contentDiv);
                const textContent = contentDiv.textContent || contentDiv.innerText;
                
                let match;
                const matches = [];
                while ((match = pattern.exec(textContent)) !== null) {
                    matches.push({
                        index: match.index,
                        length: match[0].length,
                        text: match[0]
                    });
                    if (!pattern.global) break;
                }
                
                if (matches.length > 0) {
                    // Highlight matches in HTML
                    let highlightedHTML = originalHTML;
                    let offset = 0;
                    
                    matches.forEach((match, index) => {
                        const beforeText = textContent.substring(0, match.index);
                        const matchText = match.text;
                        
                        // Find the position in HTML
                        const htmlPosition = this.findTextPositionInHTML(originalHTML, beforeText);
                        if (htmlPosition !== -1) {
                            const highlightClass = index === 0 ? 'search-highlight current' : 'search-highlight';
                            const highlightHTML = `<span class="${highlightClass}">${this.escapeHtml(matchText)}</span>`;
                            
                            highlightedHTML = highlightedHTML.substring(0, htmlPosition + offset) +
                                            highlightHTML +
                                            highlightedHTML.substring(htmlPosition + offset + matchText.length);
                            
                            offset += highlightHTML.length - matchText.length;
                        }
                        
                        this.searchResults.push({
                            messageIndex,
                            message,
                            contentDiv,
                            matchIndex: index
                        });
                    });
                    
                    contentDiv.innerHTML = highlightedHTML;
                }
            });
            
            this.updateSearchResults(this.searchResults.length);
            
            if (this.searchResults.length > 0) {
                this.currentSearchIndex = 0;
                this.scrollToSearchResult(0);
            }
            
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Invalid search pattern');
        }
    }
    
    findTextPositionInHTML(html, textToFind) {
        // Simple approach: remove HTML tags and find position
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        const plainText = tempDiv.textContent || tempDiv.innerText;
        return plainText.indexOf(textToFind);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    clearSearchHighlights() {
        this.originalContent.forEach((originalHTML, contentDiv) => {
            contentDiv.innerHTML = originalHTML;
        });
    }
    
    clearSearch() {
        this.searchInput.value = '';
        this.clearSearchHighlights();
        this.searchResults = [];
        this.currentSearchIndex = -1;
        this.updateSearchResults(0);
        this.searchClearBtn.style.display = 'none';
    }
    
    updateSearchResults(count) {
        this.searchResultsCount.textContent = `${count} result${count !== 1 ? 's' : ''}`;
        
        const hasResults = count > 0;
        this.prevResult.disabled = !hasResults;
        this.nextResult.disabled = !hasResults;
    }
    
    navigateSearchResults(direction) {
        if (this.searchResults.length === 0) return;
        
        // Update current index
        this.currentSearchIndex += direction;
        
        if (this.currentSearchIndex >= this.searchResults.length) {
            this.currentSearchIndex = 0;
        } else if (this.currentSearchIndex < 0) {
            this.currentSearchIndex = this.searchResults.length - 1;
        }
        
        this.scrollToSearchResult(this.currentSearchIndex);
    }
    
    scrollToSearchResult(index) {
        if (index < 0 || index >= this.searchResults.length) return;
        
        // Remove current highlight from all results
        this.messagesContainer.querySelectorAll('.search-highlight.current').forEach(el => {
            el.classList.remove('current');
        });
        
        // Add current highlight to the target result
        const result = this.searchResults[index];
        const highlights = result.contentDiv.querySelectorAll('.search-highlight');
        if (highlights[result.matchIndex]) {
            highlights[result.matchIndex].classList.add('current');
        }
        
        // Scroll to the message
        result.message.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
        
        // Update results count display
        this.searchResultsCount.textContent = `${index + 1} of ${this.searchResults.length} results`;
    }
    
    // Table of Contents functionality
    setupTOCEventListeners() {
        // TOC button toggle
        this.tocBtn.addEventListener('click', () => {
            this.toggleTOC();
        });
        
        // TOC close button
        this.tocCloseBtn.addEventListener('click', () => {
            this.hideTOC();
        });
    }
    
    toggleTOC() {
        const isVisible = this.tocSidebar.style.display !== 'none';
        if (isVisible) {
            this.hideTOC();
        } else {
            this.showTOC();
        }
    }
    
    showTOC() {
        this.tocSidebar.style.display = 'flex';
        this.chatContentWrapper.classList.add('toc-open');
    }
    
    hideTOC() {
        this.tocSidebar.style.display = 'none';
        this.chatContentWrapper.classList.remove('toc-open');
    }
    
    generateTOC() {
        this.tocItems = [];
        this.tocContent.innerHTML = '';
        
        const messages = this.messagesContainer.querySelectorAll('.message');
        let tocIndex = 0;
        const conversationStructure = [];
        
        // Build conversation-based structure: User Query -> Assistant Response (with headers/lists)
        messages.forEach((message, messageIndex) => {
            const contentDiv = message.querySelector('.message-content');
            if (!contentDiv) return;
            
            const isUser = message.classList.contains('user');
            const isAssistant = message.classList.contains('assistant');
            
            if (isUser) {
                // User message becomes top-level item
                const userText = contentDiv.textContent.trim();
                if (userText) {
                    const userId = `toc-user-${tocIndex}`;
                    message.id = userId;
                    
                    conversationStructure.push({
                        type: 'user',
                        level: 0, // Highest level
                        text: this.truncateText(userText, 80),
                        fullText: userText,
                        headerId: userId,
                        messageIndex: messageIndex,
                        element: message,
                        children: []
                    });
                    
                    tocIndex++;
                }
            } else if (isAssistant) {
                // Find the most recent user message to attach this response to
                const currentUserIndex = conversationStructure.length - 1;
                if (currentUserIndex >= 0 && conversationStructure[currentUserIndex].type === 'user') {
                    const currentUser = conversationStructure[currentUserIndex];
                    
                    // Extract headers from assistant response
                    const headers = contentDiv.querySelectorAll('h1, h2, h3, h4, h5, h6');
                    headers.forEach(header => {
                        const level = parseInt(header.tagName.charAt(1));
                        const text = header.textContent.trim();
                        
                        if (text) {
                            const headerId = `toc-header-${tocIndex}`;
                            header.id = headerId;
                            
                            currentUser.children.push({
                                type: 'header',
                                level: level, // H1=1, H2=2, etc.
                                text: text,
                                headerId: headerId,
                                messageIndex: messageIndex,
                                element: header,
                                children: []
                            });
                            
                            tocIndex++;
                        }
                    });
                    
                    // Extract lists from assistant response
                    const lists = contentDiv.querySelectorAll('ul, ol');
                    lists.forEach((list, listIndex) => {
                        const listItems = list.querySelectorAll('li');
                        if (listItems.length > 0) {
                            const listId = `toc-list-${tocIndex}`;
                            list.id = listId;
                            
                            const listType = list.tagName.toLowerCase() === 'ul' ? 'unordered' : 'ordered';
                            const firstItem = listItems[0].textContent.trim();
                            
                            currentUser.children.push({
                                type: 'list',
                                level: 7, // Lower than all headers
                                text: `${listType === 'ordered' ? 'Numbered' : 'Bulleted'} List (${listItems.length} items)`,
                                preview: this.truncateText(firstItem, 40),
                                headerId: listId,
                                messageIndex: messageIndex,
                                element: list,
                                itemCount: listItems.length,
                                children: []
                            });
                            
                            tocIndex++;
                        }
                    });
                }
            }
        });
        
        if (conversationStructure.length === 0) {
            const noItemsMsg = document.createElement('div');
            noItemsMsg.className = 'toc-item';
            noItemsMsg.style.fontStyle = 'italic';
            noItemsMsg.style.color = 'var(--text-muted)';
            noItemsMsg.textContent = 'No conversation structure found';
            this.tocContent.appendChild(noItemsMsg);
            return;
        }
        
        // Build hierarchical structure for each user query
        conversationStructure.forEach(userQuery => {
            if (userQuery.children.length > 0) {
                // Sort children: headers first (by level), then lists
                userQuery.children.sort((a, b) => {
                    if (a.type === 'header' && b.type === 'header') {
                        return a.level - b.level; // H1 before H2, etc.
                    } else if (a.type === 'header' && b.type === 'list') {
                        return -1; // Headers before lists
                    } else if (a.type === 'list' && b.type === 'header') {
                        return 1; // Lists after headers
                    }
                    return 0;
                });
                
                // Build hierarchy within headers
                userQuery.children = this.buildResponseHierarchy(userQuery.children);
            }
        });
        
        // Render the conversation structure
        this.renderConversationTOC(conversationStructure);
    }
    
    buildResponseHierarchy(items) {
        const result = [];
        const stack = [];
        
        items.forEach(item => {
            if (item.type === 'list') {
                // Lists go at the end, not nested
                result.push(item);
                return;
            }
            
            // Handle header hierarchy
            while (stack.length > 0 && stack[stack.length - 1].level >= item.level) {
                stack.pop();
            }
            
            if (stack.length === 0) {
                result.push(item);
            } else {
                const parent = stack[stack.length - 1];
                if (!parent.children) {
                    parent.children = [];
                }
                parent.children.push(item);
            }
            
            stack.push(item);
        });
        
        return result;
    }
    
    renderConversationTOC(structure) {
        structure.forEach((userQuery, queryIndex) => {
            const querySection = document.createElement('div');
            querySection.className = 'toc-section';
            
            // Create user query item
            const userItem = this.createConversationTOCItem(userQuery, queryIndex + 1);
            querySection.appendChild(userItem);
            
            // Render assistant response items
            if (userQuery.children.length > 0) {
                const responseContainer = document.createElement('div');
                responseContainer.className = 'toc-response-container';
                this.renderTOCItems(userQuery.children, responseContainer);
                querySection.appendChild(responseContainer);
            }
            
            this.tocContent.appendChild(querySection);
        });
    }
    
    renderTOCItems(items, container) {
        items.forEach(item => {
            const tocItem = this.createConversationTOCItem(item);
            container.appendChild(tocItem);
            
            // Recursively render children
            if (item.children && item.children.length > 0) {
                this.renderTOCItems(item.children, container);
            }
        });
    }
    
    createConversationTOCItem(item, queryNumber = null) {
        const tocItem = document.createElement('div');
        
        if (item.type === 'user') {
            tocItem.className = 'toc-item toc-user-query';
        } else if (item.type === 'header') {
            tocItem.className = `toc-item level-${item.level}`;
        } else if (item.type === 'list') {
            tocItem.className = 'toc-item toc-list-item';
        }
        
        // Create icon
        const icon = document.createElement('div');
        icon.className = 'toc-item-icon';
        
        if (item.type === 'user') {
            icon.textContent = 'Q' + (queryNumber || '');
            icon.style.background = 'var(--primary-color)';
            icon.style.color = 'white';
        } else if (item.type === 'header') {
            icon.textContent = this.getHeaderIcon(item.level);
        } else if (item.type === 'list') {
            icon.textContent = item.itemCount;
            icon.style.background = 'var(--success-color)';
            icon.style.color = 'white';
        }
        
        // Create text content
        const textSpan = document.createElement('span');
        textSpan.className = 'toc-item-text';
        textSpan.textContent = item.text;
        textSpan.title = item.fullText || item.text;
        
        // Create preview for lists
        if (item.type === 'list' && item.preview) {
            const previewSpan = document.createElement('div');
            previewSpan.className = 'toc-item-preview';
            previewSpan.textContent = `"${item.preview}..."`;
            textSpan.appendChild(previewSpan);
        }
        
        // Create count badge if item has children
        let countBadge = null;
        if (item.children && item.children.length > 0) {
            countBadge = document.createElement('span');
            countBadge.className = 'toc-item-count';
            countBadge.textContent = this.countAllChildren(item);
        }
        
        // Assemble the item
        tocItem.appendChild(icon);
        tocItem.appendChild(textSpan);
        if (countBadge) {
            tocItem.appendChild(countBadge);
        }
        
        // Add click handler
        tocItem.addEventListener('click', (e) => {
            e.stopPropagation();
            this.scrollToTOCItem(item.headerId);
        });
        
        // Store reference for later use
        this.tocItems.push({
            element: tocItem,
            header: item.element,
            level: item.level,
            text: item.text,
            messageIndex: item.messageIndex,
            headerId: item.headerId,
            type: item.type
        });
        
        return tocItem;
    }
    
    getHeaderIcon(level) {
        const icons = {
            1: 'H1',
            2: 'H2', 
            3: 'H3',
            4: 'H4',
            5: 'H5',
            6: 'H6'
        };
        return icons[level] || 'H';
    }
    
    countAllChildren(item) {
        let count = item.children ? item.children.length : 0;
        if (item.children) {
            item.children.forEach(child => {
                count += this.countAllChildren(child);
            });
        }
        return count;
    }
    
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    }
    
    scrollToTOCItem(headerId) {
        const header = document.getElementById(headerId);
        if (header) {
            header.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Update active TOC item
            this.tocContent.querySelectorAll('.toc-item').forEach(item => {
                item.classList.remove('active');
            });
            
            const tocItem = this.tocItems.find(item => item.headerId === headerId);
            if (tocItem) {
                tocItem.element.classList.add('active');
            }
        }
    }
}

// Initialize the chat reader when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChatReader();
});

// Add some utility functions for better user experience
window.addEventListener('beforeunload', (e) => {
    // Warn user if they're about to leave with loaded chat
    const chatContainer = document.getElementById('chatContainer');
    if (chatContainer && chatContainer.style.display !== 'none') {
        e.preventDefault();
        e.returnValue = '';
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + O to open file
    if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        document.getElementById('fileInput').click();
    }
    
    // Ctrl/Cmd + F to open search
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        const chatContainer = document.getElementById('chatContainer');
        if (chatContainer && chatContainer.style.display !== 'none') {
            document.getElementById('searchBtn').click();
        }
    }
    
    // Escape to clear chat or close panels
    if (e.key === 'Escape') {
        const searchPanel = document.getElementById('searchPanel');
        const tocSidebar = document.getElementById('tocSidebar');
        
        if (searchPanel && searchPanel.style.display !== 'none') {
            document.getElementById('searchBtn').click();
        } else if (tocSidebar && tocSidebar.style.display !== 'none') {
            document.getElementById('tocBtn').click();
        } else {
            const chatContainer = document.getElementById('chatContainer');
            if (chatContainer && chatContainer.style.display !== 'none') {
                document.getElementById('clearBtn').click();
            }
        }
    }
});