function main(args) {
    const name = args.name || 'stranger'
    const greeting = 'Hello ' + name + '!'
    console.log(greeting)
    
    return {
        statusCode: 200,
        headers: { 
            'Content-Type': 'application/json'
        },
        body: {
            message: greeting,
            name: name,
            timestamp: new Date().toISOString()
        }
    }
}
