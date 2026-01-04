// static/js/group.js - Group chat functionality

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
            messageHTML += `<span class="sender-name">${this.escapeHtml(data.sender_name)}</span>`;
        }
        
        messageHTML += `
            <div class="message-bubble">
                <p>${this.escapeHtml(data.message)}</p>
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
    
    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize group chat when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = document.body.getAttribute('data-current-user');
    const groupId = document.body.getAttribute('data-group-id');
    
    if (currentUser && groupId) {
        window.groupChatManager = new GroupChatManager(currentUser, groupId);
    }
});