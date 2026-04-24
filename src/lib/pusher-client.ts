import * as PusherModule from 'pusher-js'

const PusherCtor = (PusherModule as any).Pusher ?? (PusherModule as any).default?.Pusher ?? (PusherModule as any).default ?? PusherModule

export const pusherClient = new PusherCtor(
  process.env.NEXT_PUBLIC_PUSHER_KEY!,
  { cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER! }
)
