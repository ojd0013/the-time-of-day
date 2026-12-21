# The Time of Daye

1. Unzip this folder.
2. On github.com, create a new repository, choose "uploading an existing file", and drag in everything inside the folder, keeping the subfolders.
3. On netlify.com, add a new project and import that repository.
4. In the project's environment variables, add HAI_API_KEY with your H Company key. Then redeploy.
5. Test it: a normal story, "they blocked me", "I'm 16", and a message meant to guilt them.

Never put the key in any file. To change the assistant's behavior, edit INSTRUCTIONS in netlify/functions/chat.mjs.
