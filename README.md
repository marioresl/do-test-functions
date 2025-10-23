# DigitalOcean Functions - Demo Projekt

Ein minimales Beispielprojekt für DigitalOcean Functions.

## Projektstruktur

```
do-test-functions/
├── project.yml              # Hauptkonfiguration
├── packages/
│   └── sample/              # Package-Gruppe
│       └── hello/
│           └── hello.js     # Function Code
└── .gitignore
```

## project.yml - Konfiguration erklärt

Die `project.yml` ist die zentrale Konfigurationsdatei für DO Functions:

### Top-Level Felder

```yaml
parameters: {}      # Globale Parameter für alle Functions
environment: {}     # Globale Umgebungsvariablen
packages:           # Liste der Function-Packages
```

### Package Konfiguration

```yaml
- name: sample                # Package Name (URL: /api/v1/web/sample/...)
  shared: false               # false = privat, nur für dich
  environment: {}             # Package-spezifische Env-Vars
  parameters: {}              # Package-spezifische Parameter
  annotations: {}             # Metadaten (z.B. für Rate-Limiting)
```

**Wichtig:** Der Package-Name wird Teil der URL!

### Function Konfiguration

```yaml
- name: hello                 # Function Name
  binary: false               # true nur für kompilierte Binaries
  main: ""                    # Leer = verwendet main() Funktion
  runtime: nodejs:default     # Runtime (nodejs:default, python:default, etc.)
  web: true                   # Macht Function über HTTP erreichbar
  webSecure: false            # true = erfordert Authentifizierung
  parameters: {}              # Function-spezifische Parameter
  environment: {}             # Function-spezifische Env-Vars
  annotations: {}             # Metadaten für diese Function
  limits: {}                  # Ressourcen-Limits (Timeout, Memory)
```

### Wichtige Felder im Detail

**runtime:**
- `nodejs:default` - Node.js (aktuelle Version)
- `python:default` - Python 3
- `go:default` - Go
- `php:default` - PHP

**web:**
- `true` - Function ist über HTTPS URL aufrufbar
- `false` - Nur über doctl/API aufrufbar

**webSecure:**
- `false` - Öffentlich zugänglich (Standard)
- `true` - Benötigt Authentifizierung

**limits:** (optional)
```yaml
limits:
  timeout: 60000     # Millisekunden (max 600000 = 10 Min)
  memory: 256        # MB (128-3008 MB)
  logs: 10           # MB für Logs
```

## Function Code Struktur

Eine DO Function muss eine `main()` Funktion exportieren:

```javascript
function main(args) {
    // args enthält alle Parameter
    return {
        body: "Response"  // Minimale Response
    }
}
```

### Vollständige Response mit Headers

```javascript
return {
    statusCode: 200,
    headers: { 
        'Content-Type': 'application/json' 
    },
    body: { 
        message: "Hello" 
    }
}
```

### Parameter Zugriff

```javascript
args.name           // Query/Body Parameter
args.__ow_method    // HTTP Method (GET, POST, etc.)
args.__ow_path      // Request Path
args.__ow_headers   // HTTP Headers
```

## Deployment

```bash
#Namespace erstellen (UI oder shell)
doctl serverless namespace create --label do-test-functions --region fra  

# Vor ersten deploy wenn Namespace nicht frisch erstellt
doctl serverless connect

# In fish shell:
doctl serverless deploy .

# Function URL abrufen:
doctl serverless functions get sample/hello --url
```

## Testen

```bash
# Lokal testen (vor Deployment):
doctl serverless functions invoke sample/hello

# Mit Parametern:
doctl serverless functions invoke sample/hello -p name:Max

# Nach Deployment via HTTP:
curl "https://YOUR_NAMESPACE.digitaloceanspaces.com/api/v1/web/sample/hello?name=Max"
```

## Environment Variables

Umgebungsvariablen können auf 3 Ebenen gesetzt werden:

1. **Global** (für alle Functions):
```yaml
environment:
  API_KEY: "secret123"
```

2. **Package-Level** (für alle Functions im Package):
```yaml
packages:
  - name: sample
    environment:
      DB_HOST: "localhost"
```

3. **Function-Level** (nur für eine Function):
```yaml
functions:
  - name: hello
    environment:
      DEBUG: "true"
```

**Priorität:** Function-Level > Package-Level > Global

## Best Practices

1. **Secrets niemals committen** - Nutze Environment Variables
2. **web: true** für HTTP APIs
3. **Timeouts setzen** wenn Functions länger laufen
4. **console.log()** für Debugging - Logs mit `doctl serverless activations logs` abrufen
5. **Return Format beachten** - Immer `body` zurückgeben

## Nützliche Befehle

```bash
# Deployment
doctl serverless deploy .

# Logs anzeigen
doctl serverless activations list
doctl serverless activations logs --function sample/hello

# Function löschen
doctl serverless undeploy sample/hello

# Alles löschen
doctl serverless undeploy --all

# Watch mode (auto-deploy bei Änderungen)
doctl serverless watch .
```

## Weitere Infos

- [DO Functions Docs](https://docs.digitalocean.com/products/functions/)
- [doctl Reference](https://docs.digitalocean.com/reference/doctl/reference/serverless/)
