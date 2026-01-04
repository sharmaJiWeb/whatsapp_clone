# app.py - Main Flask application file
from flask import Flask, render_template, request, session, redirect, url_for
from flask_socketio import SocketIO, emit, join_room, leave_room
from datetime import datetime
import secrets

app = Flask(__name__)
app.config['SECRET_KEY'] = secrets.token_hex(16)
socketio = SocketIO(app, cors_allowed_origins="*")

# In-memory storage (replace with database in production)
users = {
    'user1': {'name': 'Alice Johnson', 'status': 'online'},
    'user2': {'name': 'Bob Smith', 'status': 'offline'},
    'user3': {'name': 'Charlie Brown', 'status': 'online'},
    'user4': {'name': 'Diana Prince', 'status': 'online'},
}

groups = {
    'group1': {'name': 'Family', 'members': ['user1', 'user2', 'user3']},
    'group2': {'name': 'Work Team', 'members': ['user1', 'user4']},
    'group3': {'name': 'Friends', 'members': ['user2', 'user3', 'user4']},
}

# Store messages in memory
messages = {}
group_messages = {}

# Store call history
call_history = [
    {'contact': 'Alice Johnson', 'type': 'incoming', 'time': '10:30 AM', 'date': 'Today'},
    {'contact': 'Bob Smith', 'type': 'outgoing', 'time': '9:15 AM', 'date': 'Today'},
    {'contact': 'Charlie Brown', 'type': 'missed', 'time': '8:45 PM', 'date': 'Yesterday'},
    {'contact': 'Diana Prince', 'type': 'incoming', 'time': '7:20 PM', 'date': 'Yesterday'},
]

# Home route - redirects to login or chats
@app.route('/')
def index():
    if 'username' in session:
        return redirect(url_for('chats'))
    return redirect(url_for('login'))

# Login page
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        if username in users:
            session['username'] = username
            session['display_name'] = users[username]['name']
            return redirect(url_for('chats'))
        return render_template('login.html', error='User not found')
    return render_template('login.html')

# Logout
@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

# Chats page - shows list of users
@app.route('/chats')
def chats():
    if 'username' not in session:
        return redirect(url_for('login'))
    
    current_user = session['username']
    user_list = {k: v for k, v in users.items() if k != current_user}
    
    return render_template('chats.html', 
                         users=user_list,
                         current_user=session['display_name'])

# Groups page - shows list of groups
@app.route('/groups')
def groups_page():
    if 'username' not in session:
        return redirect(url_for('login'))
    
    current_user = session['username']
    # Filter groups that current user is member of
    user_groups = {k: v for k, v in groups.items() 
                   if current_user in v['members']}
    
    return render_template('groups.html', 
                         groups=user_groups,
                         current_user=session['display_name'])

# Calls page - shows call history
@app.route('/calls')
def calls():
    if 'username' not in session:
        return redirect(url_for('login'))
    
    return render_template('calls.html', 
                         calls=call_history,
                         current_user=session['display_name'])

# One-to-one chat page
@app.route('/chat/<user_id>')
def chat(user_id):
    if 'username' not in session:
        return redirect(url_for('login'))
    
    if user_id not in users:
        return redirect(url_for('chats'))
    
    current_user = session['username']
    chat_key = tuple(sorted([current_user, user_id]))
    chat_messages = messages.get(chat_key, [])
    
    return render_template('chat.html',
                         contact=users[user_id],
                         contact_id=user_id,
                         messages=chat_messages,
                         current_user=current_user,
                         display_name=session['display_name'])

# Group chat page
@app.route('/group/<group_id>')
def group_chat(group_id):
    if 'username' not in session:
        return redirect(url_for('login'))
    
    if group_id not in groups:
        return redirect(url_for('groups_page'))
    
    current_user = session['username']
    if current_user not in groups[group_id]['members']:
        return redirect(url_for('groups_page'))
    
    chat_messages = group_messages.get(group_id, [])
    
    return render_template('group_chat.html',
                         group=groups[group_id],
                         group_id=group_id,
                         messages=chat_messages,
                         current_user=current_user,
                         display_name=session['display_name'])

# Settings page
@app.route('/settings')
def settings():
    if 'username' not in session:
        return redirect(url_for('login'))
    
    return render_template('settings.html',
                         current_user=session['display_name'])

# Socket.IO event handlers
@socketio.on('connect')
def handle_connect():
    print('Client connected')

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

# Handle one-to-one messages
@socketio.on('send_message')
def handle_message(data):
    sender = data['sender']
    receiver = data['receiver']
    message = data['message']
    timestamp = datetime.now().strftime('%H:%M')
    
    # Create unique chat key (sorted to ensure consistency)
    chat_key = tuple(sorted([sender, receiver]))
    
    # Store message
    if chat_key not in messages:
        messages[chat_key] = []
    
    msg_data = {
        'sender': sender,
        'message': message,
        'timestamp': timestamp
    }
    messages[chat_key].append(msg_data)
    
    # Emit to both users
    emit('receive_message', msg_data, broadcast=True)

# Handle joining a group room
@socketio.on('join_group')
def handle_join_group(data):
    room = data['room']
    join_room(room)
    print(f"User joined group: {room}")

# Handle leaving a group room
@socketio.on('leave_group')
def handle_leave_group(data):
    room = data['room']
    leave_room(room)
    print(f"User left group: {room}")

# Handle group messages
@socketio.on('send_group_message')
def handle_group_message(data):
    sender = data['sender']
    group_id = data['group_id']
    message = data['message']
    timestamp = datetime.now().strftime('%H:%M')
    
    # Store message
    if group_id not in group_messages:
        group_messages[group_id] = []
    
    # Get sender's display name
    sender_name = users.get(sender, {}).get('name', 'Unknown')
    
    msg_data = {
        'sender': sender,
        'sender_name': sender_name,
        'message': message,
        'timestamp': timestamp
    }
    group_messages[group_id].append(msg_data)
    
    # Emit to all users in the group room
    emit('receive_group_message', msg_data, room=group_id)

if __name__ == '__main__':
    socketio.run(app, debug=True, port=5000)