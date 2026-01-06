export function getResponse(res, code, contenttype, data){
    res.statusCode = code
    res.setHeader('Content-Type', contenttype)
    res.end(data)
}