import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { FRONTEND_URL } from 'src/url';

@WebSocketGateway({
  cors: {
    origin: FRONTEND_URL,
    credentials: true,
  },
})
export class SupportMessageGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    const user = client.data.user;

    if (!user) {
      client.disconnect();
      return;
    }

    console.log(`🟢 Connected ${user._id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`🔴 Disconnected ${client.id}`);
  }

  // JOIN CONVERSATION

  @SubscribeMessage('join-conversation')
  async joinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
    },
  ) {
    await client.join(data.conversationId);

    client.emit('joined-conversation', {
      conversationId: data.conversationId,
    });
  }

  // LEAVE CONVERSATION

  @SubscribeMessage('leave-conversation')
  async leaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
    },
  ) {
    await client.leave(data.conversationId);
  }

  // TYPING

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
      isTyping: boolean;
    },
  ) {
    const senderId = client.data.user._id;

    client.to(data.conversationId).emit('typing', {
      senderId,
      isTyping: data.isTyping,
    });
  }

  // MESSAGE SEEN

  @SubscribeMessage('message-seen')
  handleSeen(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
    },
  ) {
    const userId = client.data.user._id;

    client.to(data.conversationId).emit('message-seen', {
      userId,
    });
  }

  // NEW MESSAGE EVENT

  emitNewMessage(conversationId: string, message: any) {
    this.server.to(conversationId).emit('receive-message', message);
  }
}
