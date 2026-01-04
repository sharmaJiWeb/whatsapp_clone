// static/js/app.js - Complete WhatsApp Clone JavaScript

// ============================================
// COMMON UTILITIES
// ============================================

// Toggle dropdown menu
function toggleMenu() {
    const menu = document.getElementById('dropdownMenu');
    if (menu) {
        menu.classList.toggle('show');
    }
}

// Close menu when clicking outside
window.onclick = function(event) {
    if (!event.target.matches('.menu-btn') && !event.target.matches('.menu-btn span')) {
        const menu = document.getElementById('dropdownMenu');
        if (menu && menu.classList.contains('show')) {
            menu.classList.remove('show');
        }
    }
}

// Utility: Scroll to bottom
function scrollToBottom(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollTop = element.scrollHeight;
    }
}

// Utility: Get current time
function getCurrentTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

// Utility: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// ONE-TO-ONE CHAT FUNCTIONALITY
// ============================================

class ChatManager {
    constructor(currentUser, contactId) {
        this.socket = io();
        this.currentUser = currentUser;
        this.contactId = contactId;
        this.messagesArea = document.getElementById('messagesArea');
        this.messageInput = document.getElementById('messageText');
        
        this.init();
    }
    
    init() {
        // Initial scroll to bottom
        this.scrollToBottom();
        
        // Listen for incoming messages
        this.socket.on('receive_message', (data) => this.handleReceiveMessage(data));
        
        // Focus input on load
        if (this.messageInput) {
            this.messageInput.focus();
        }
    }
    
    scrollToBottom() {
        if (this.messagesArea) {
            this.messagesArea.scrollTop = this.messagesArea.scrollHeight;
        }
    }
    
    sendMessage() {
        if (!this.messageInput) return;
        
        const message = this.messageInput.value.trim();
        
        if (message === '') return;
        
        // Emit message to server
        this.socket.emit('send_message', {
            sender: this.currentUser,
            receiver: this.contactId,
            message: message
        });
        
        // Clear input
        this.messageInput.value = '';
        this.messageInput.focus();
    }
    
    handleReceiveMessage(data) {
        // Only display if message involves current chat
        const isRelevant = (data.sender === this.currentUser && this.contactId === this.contactId) ||
                          (data.sender === this.contactId && this.currentUser === this.currentUser);
        
        if (!isRelevant) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = data.sender === this.currentUser ? 'message sent' : 'message received';
        
        messageDiv.innerHTML = `
            <div class="message-bubble">
                <p>${escapeHtml(data.message)}</p>
                <span class="message-time">${data.timestamp}</span>
            </div>
        `;
        
        this.messagesArea.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    handleKeyPress(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.sendMessage();
        }
    }
}

// ============================================
// GROUP CHAT FUNCTIONALITY
// ============================================

class GroupChatManager {
    constructor(currentUser, groupId) {
        this.socket = io();
        this.currentUser = currentUser;
        this.groupId = groupId;
        this.messagesArea = document.getElementById('messagesArea');
        this.messageInput = document.getElementById('messageText');
        
        this.init();
    }
    
    init() {
        // Join the group room
        this.socket.emit('join_group', { room: this.groupId });
        
        // Initial scroll to bottom
        this.scrollToBottom();
        
        // Listen for incoming group messages
        this.socket.on('receive_group_message', (data) => this.handleReceiveMessage(data));
        
        // Leave room when page unloads
        window.addEventListener('beforeunload', () => {
            this.socket.emit('leave_group', { room: this.groupId });
        });
        
        // Focus input on load
        if (this.messageInput) {
            this.messageInput.focus();
        }
    }
    
    scrollToBottom() {
        if (this.messagesArea) {
            this.messagesArea.scrollTop = this.messagesArea.scrollHeight;
        }
    }
    
    sendMessage() {
        if (!this.messageInput) return;
        
        const message = this.messageInput.value.trim();
        
        if (message === '') return;
        
        // Emit message to server
        this.socket.emit('send_group_message', {
            sender: this.currentUser,
            group_id: this.groupId,
            message: message
        });
        
        // Clear input
        this.messageInput.value = '';
        this.messageInput.focus();
    }
    
    handleReceiveMessage(data) {
        const messageDiv = document.createElement('div');
        messageDiv.className = data.sender === this.currentUser ? 'message sent' : 'message received';
        
        let messageHTML = '';
        
        // Show sender name for received messages
        if (data.sender !== this.currentUser) {
            messageHTML += `<span class="sender-name">${escapeHtml(data.sender_name)}</span>`;
        }
        
        messageHTML += `
            <div class="message-bubble">
                <p>${escapeHtml(data.message)}</p>
                <span class="message-time">${data.timestamp}</span>
            </div>
        `;
        
        messageDiv.innerHTML = messageHTML;
        this.messagesArea.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    handleKeyPress(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.sendMessage();
        }
    }
}

// ============================================
// CALL FUNCTIONALITY
// ============================================

class CallManager {
    constructor() {
        this.modal = document.getElementById('callModal');
        this.callingContact = document.getElementById('callingContact');
        this.currentCall = null;
        
        this.init();
    }
    
    init() {
        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            if (event.target === this.modal) {
                this.endCall();
            }
        });
        
        // Mark calls tab as active
        const callTab = document.querySelector('a[href*="/calls"]');
        if (callTab) {
            callTab.classList.add('active');
        }
    }
    
    initiateCall(contactName, callType = 'voice') {
        console.log(`Initiating ${callType} call to:`, contactName);
        
        this.currentCall = {
            contact: contactName,
            type: callType,
            startTime: new Date()
        };
        
        // Update modal
        if (this.callingContact) {
            this.callingContact.textContent = `Calling ${contactName}...`;
        }
        
        // Show modal
        if (this.modal) {
            this.modal.style.display = 'flex';
        }
        
        // TODO: Initialize WebRTC connection here
        // Example: this.initWebRTC();
        
        // Simulate connection (remove this in production)
        setTimeout(() => {
            this.updateCallStatus('Connected');
        }, 2000);
    }
    
    endCall() {
        console.log('Call ended');
        
        if (this.currentCall) {
            const duration = new Date() - this.currentCall.startTime;
            console.log(`Call duration: ${Math.floor(duration / 1000)} seconds`);
        }
        
        // Hide modal
        if (this.modal) {
            this.modal.style.display = 'none';
        }
        
        // TODO: Close WebRTC connection here
        // Example: this.closeWebRTC();
        
        this.currentCall = null;
    }
    
    updateCallStatus(status) {
        const statusElement = document.querySelector('.call-status');
        if (statusElement) {
            statusElement.textContent = status;
        }
    }
    
    // Placeholder for WebRTC initialization
    initWebRTC() {
        // TODO: Implement WebRTC
        // 1. Get user media (audio/video)
        // 2. Create peer connection
        // 3. Exchange ICE candidates
        // 4. Handle connection state changes
        console.log('WebRTC initialization placeholder');
    }
    
    // Placeholder for WebRTC cleanup
    closeWebRTC() {
        // TODO: Close all WebRTC connections
        // 1. Stop media streams
        // 2. Close peer connection
        // 3. Clean up resources
        console.log('WebRTC cleanup placeholder');
    }
}

// ============================================
// GLOBAL FUNCTIONS (for inline handlers)
// ============================================

// Send message (used by both chat types)
function sendMessage() {
    if (window.chatManager) {
        window.chatManager.sendMessage();
    } else if (window.groupChatManager) {
        window.groupChatManager.sendMessage();
    }
}

// Handle key press
function handleKeyPress(event) {
    if (window.chatManager) {
        window.chatManager.handleKeyPress(event);
    } else if (window.groupChatManager) {
        window.groupChatManager.handleKeyPress(event);
    }
}

// Initiate call
function initiateCall(contactName) {
    if (window.callManager) {
        window.callManager.initiateCall(contactName);
    }
}

// End call
function endCall() {
    if (window.callManager) {
        window.callManager.endCall();
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('WhatsApp Clone - JavaScript Loaded');
    
    // Initialize Chat Manager (for one-to-one chat pages)
    const currentUser = document.body.getAttribute('data-current-user');
    const contactId = document.body.getAttribute('data-contact-id');
    
    if (currentUser && contactId) {
        console.log('Initializing Chat Manager');
        window.chatManager = new ChatManager(currentUser, contactId);
    }
    
    // Initialize Group Chat Manager (for group chat pages)
    const groupId = document.body.getAttribute('data-group-id');
    
    if (currentUser && groupId) {
        console.log('Initializing Group Chat Manager');
        window.groupChatManager = new GroupChatManager(currentUser, groupId);
    }
    
    // Initialize Call Manager (for calls page)
    const callModal = document.getElementById('callModal');
    if (callModal) {
        console.log('Initializing Call Manager');
        window.callManager = new CallManager();
    }
    
    // Mark active tab
    const currentPath = window.location.pathname;
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        if (tab.getAttribute('href') === currentPath) {
            tab.classList.add('active');
        }
    });
});