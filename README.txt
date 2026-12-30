ATELIER - interactive studio (static site for Vercel)

DEPLOY WITH YOUR GITHUB REPO
1. Unzip.
2. In the repo: Add file > Upload files. Drag in the "public" folder and "vercel.json".
3. Commit. Vercel deploys on its own. vercel.json tells it to skip any build.

DEPLOY WITHOUT GITHUB
Open a terminal in this folder and run:  npx vercel --prod

WHAT IS INSIDE
public/index.html     the app
public/media/         covers, logo, rug
public/media/beats/   13 beat videos (to add one, copy it here and add its
                      path to the "beats:" list in index.html)

BOOKINGS
In index.html find  email:''  and put your address between the quotes.
