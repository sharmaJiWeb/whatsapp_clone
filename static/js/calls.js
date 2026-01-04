// static/js/calls.js - Call functionality (UI ready for WebRTC)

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
        // Example:
        // this.initWebRTC();
        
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
        // Example:
        // this.closeWebRTC();
        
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

// Global functions for button onclick handlers
function initiateCall(contactName) {
    if (window.callManager) {
        window.callManager.initiateCall(contactName);
    }
}

function endCall() {
    if (window.callManager) {
        window.callManager.endCall();
    }
}

// Initialize call manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.callManager = new CallManager();
});