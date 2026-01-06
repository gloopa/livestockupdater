import path from 'node:path'

export function getType(filepath){
    const ext = path.extname(filepath).slice(1)
    const types = {
    'html': 'text/html',
    'css': 'text/css',
    'js': 'application/javascript',
    'json': 'application/json',
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'svg': 'image/svg+xml',
    'gif': 'image/gif',
    'ico': 'image/x-icon'
  }
  return types[ext] || 'application/octet-stream'
}
