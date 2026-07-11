// Code showcase content, lifted from the landing page transclusions
// (website/src/index.md + src/partials). Kept as data so the showcase component
// stays small. Each tab holds one or more named files rendered as plain mono code
// with light comment tinting (no build-time highlighter dependency).

export type CodeFile = { name: string; lang: string; code: string };
export type CodeTab = { label: string; files: CodeFile[] };

export const CODE_TABS: CodeTab[] = [
  {
    label: 'BaaS',
    files: [
      {
        name: 'run.sh',
        lang: 'bash',
        code: `docker pull ghcr.io/fastschema/fastschema:latest
docker run \\
  -u "$UID" \\
  -p 8000:8000 \\
  -v ./data:/fastschema/data \\
  ghcr.io/fastschema/fastschema:latest`,
      },
      {
        name: 'output',
        lang: 'bash',
        code: `> Using app directory: /fastschema
> Serving files from disk [public:/files] at /fastschema/data/public
> Visit the following URL to setup the app:
  http://localhost:8000/dash/setup/?token=lUDRgoTU...`,
      },
    ],
  },
  {
    label: 'Web Framework',
    files: [
      {
        name: 'main.go',
        lang: 'go',
        code: `package main

import (
  "fmt"
  "log"

  "github.com/fastschema/fastschema"
  "github.com/fastschema/fastschema/db"
  "github.com/fastschema/fastschema/fs"
)

func main() {
  app, _ := fastschema.New(&fs.Config{
    SystemSchemas: []any{Tag{}, Blog{}},
  })

  app.API().Add(fs.Post("/blogvote", func(c fs.Context, vote *Payload) (*Response, error) {
    _, err := db.Mutation[Blog](app.DB()).
      Where(db.EQ("id", vote.ID)).
      Update(c.Context(), fs.Map{
        "$expr": fs.Map{"vote": "vote + 1"},
      })

    return &Response{
      Success: err == nil,
      Message: fmt.Sprintf("Vote for %d: %v", vote.ID, err),
    }, nil
  }))

  log.Fatal(app.Start())
}`,
      },
      {
        name: 'types.go',
        lang: 'go',
        code: `type Tag struct {
  ID    int     \`json:"id"\`
  Name  string  \`json:"name"\`
  Blogs []*Blog \`json:"blogs" fs.relation:"{'type':'m2m','schema':'blog','field':'tags','owner':true}"\`
}

type Blog struct {
  ID    int    \`json:"id"\`
  Title string \`json:"title"\`
  Vote  int    \`json:"vote"\`
  Tags  []*Tag \`json:"tags" fs.relation:"{'type':'m2m','schema':'tag','field':'blogs'}"\`
}`,
      },
    ],
  },
  {
    label: 'Plugins',
    files: [
      {
        name: 'plugin.js',
        lang: 'js',
        code: `const product = require('./schemas/product.json');
const { getRandomName, ping } = require('./utils');

const Config = config => {
  // Add product schema
  config.AddSchemas(product);
  // Change the fastschema port to 9000
  config.port = '9000';
}

const Init = plugin => {
  // Register two public resources under a 'hello' group
  plugin.resources
    .Group('hello')
    .Add(ping, { public: true })
    .Add(world, { public: true });
}

const world = async ctx => {
  const name = await getRandomName();
  return \`Hello, \${name}!\`;
}`,
      },
      {
        name: 'utils.js',
        lang: 'js',
        code: `const getRandomName = async () => {
  const names = ['Alice', 'Bob', 'Charlie', 'David', 'Eve'];
  return names[Math.floor(Math.random() * names.length)];
}

const ping = ctx => {
  return 'pong';
}

module.exports = { getRandomName, ping };`,
      },
    ],
  },
  {
    label: 'Access Control',
    files: [
      {
        name: 'check-ip.js',
        lang: 'js',
        code: `// Check if the request is coming from a valid IP address
$context.IP() in ['127.0.0.1']`,
      },
      {
        name: 'modify-request.js',
        lang: 'js',
        code: `// Get the current authenticated user ID
let authUserId = $context.User().ID;

// Modify the request filter to include the author_id
let requestFilter = $context.Arg('filter', '{}');
let authorFilter = $sprintf('{"author_id": %d}', authUserId);
let combinedFilter = $sprintf('{"$and": [%s, %s]}', requestFilter, authorFilter);

// Ensure the user can only see their own posts
let _ = $context.SetArg('filter', combinedFilter);

// Return true to continue the request
true`,
      },
    ],
  },
  {
    label: 'Setter/Getter',
    files: [
      {
        name: 'setter.js',
        lang: 'js',
        code: `// Setter for user.password field
// Check if the field has value
let hasValue = $args.Exist && $args.Value != '';

// If has value, hash it
// If not, set it to undefined to avoid saving empty string
$hasValue ? $hash($args.Value) : $undefined`,
      },
      {
        name: 'getter.js',
        lang: 'js',
        code: `// Keep the password only when explicitly asked
// (e.g. when checking login credentials), otherwise strip it.
let keepPassword = $context.Value('keeppassword') == 'true';

// Return $undefined to remove the password value
keepPassword ? $args.Value : $undefined`,
      },
    ],
  },
];
