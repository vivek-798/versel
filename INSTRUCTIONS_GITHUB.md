# How to Push Your Project to a GitHub Repository

This guide will walk you through the steps to get your project from Firebase Studio into a new GitHub repository.

## Prerequisites

1.  **Git Installed**: You need to have Git installed on your local machine. If you don't, you can download it from [git-scm.com](https://git-scm.com/).
2.  **GitHub Account**: You need a free account on [GitHub](https://github.com/).

---

## Step-by-Step Instructions

### Step 1: Create a New Repository on GitHub

1.  Go to [github.com](https://github.com) and log in.
2.  Click the **+** icon in the top-right corner and select **"New repository"**.
3.  Give your repository a name (e.g., `econexus-waste-management`).
4.  You can add a description, but it's optional.
5.  Keep the repository **Public** or **Private** as you prefer.
6.  **IMPORTANT**: Do **not** initialize the repository with a `README`, `.gitignore`, or license. We will add those files from the project.
7.  Click the **"Create repository"** button.

After creating it, you will see a page with the title "Quick setup — if you’ve done this kind of thing before." Leave this page open; you'll need to copy the repository URL from it. It will look something like this: `https://github.com/your-username/your-repo-name.git`.

### Step 2: Initialize Git in Your Project Directory

Now, open a terminal or command prompt on your local machine and navigate to your project's root directory.

Run the following command to initialize a new Git repository locally:

```bash
git init
```

### Step 3: Add and Commit Your Project Files

Next, you need to add all your project files to Git's tracking and then "commit" them, which is like creating a save point.

1.  **Add all files:**

    ```bash
    git add .
    ```

2.  **Commit the files:**

    ```bash
    git commit -m "Initial commit"
    ```

### Step 4: Connect Your Local Repository to GitHub

Now you need to tell your local Git repository where your remote GitHub repository is located.

Go back to the GitHub page for your new repository and copy the URL. Then, run the following command in your terminal, replacing `<YOUR_REPOSITORY_URL>` with the URL you copied.

```bash
git remote add origin <YOUR_REPOSITORY_URL>
```

For example:
`git remote add origin https://github.com/your-username/econexus-waste-management.git`

This command sets up a remote named `origin` that points to your GitHub repository.

### Step 5: Push Your Code to GitHub

Finally, push your committed files to GitHub. The following command sends your `main` branch to the `origin` remote.

```bash
git push -u origin main
```

*Note: Your primary branch might be named `master` instead of `main` if you are using an older version of Git. If `git push -u origin main` gives an error, try `git push -u origin master`.*

---

**That's it!** Refresh your repository page on GitHub. You should now see all of your project files. You can continue to make changes locally, and whenever you want to save them to GitHub, just run:

```bash
git add .
git commit -m "A message describing your changes"
git push
```
