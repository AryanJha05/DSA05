import { handleChat } from '../../server/ai/handler.js'
export default {
  fetch(request: Request) {
    return handleChat(request)
  },
}
