import { handleChat } from '../../server/ai/handler'
export default { fetch(request: Request) { return handleChat(request) } }
