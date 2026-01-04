// static/js/chat.js - One-to-one chat functionality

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
                <p>${this.escapeHtml(data.message)}</p>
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
    
    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize chat when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = document.body.getAttribute('data-current-user');
    const contactId = document.body.getAttribute('data-contact-id');
    
    if (currentUser && contactId) {
        window.chatManager = new ChatManager(currentUser, contactId);
    }
});