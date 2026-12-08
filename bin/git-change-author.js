#!/usr/bin/env node
"use strict";

const Tilda = require("tilda")
    , gitChangeAuthor = require("..")
    , spawn = require("spawno")
    ;

// The force flag is a boolean, but the argument parser would take the next
// argument as its value (e.g. `-f foo@bar.com Alice`), so move it to the end
const FORCE_FLAGS = ["-f", "--force"]
const argv = process.argv.slice(2)
const normalizedArgv = argv.filter(c => !FORCE_FLAGS.includes(c)).concat(
    argv.filter(c => FORCE_FLAGS.includes(c))
)

new Tilda(`${__dirname}/../package.json`, {
    options: [{
        name: "force",
        opts: ["f", "force"],
        desc: "Wheter to force the overwriting of the git backup.",
        type: Boolean
    }],
    args: [{
        name: "email"
      , desc: "The author email to set."
    }, {
        name: "name"
      , desc: "The author name to set."
    }],
    examples: [
        "git-change-author 'foo@bar.com' 'Alice B.'"
      , "git-change-author 'foo@bar.com' 'Alice B.' -f # With force"
    ],
    argv: normalizedArgv
}).main(action => {
    const email = action.args.email
    const name = action.args.name
    const proc = spawn("git", ["filter-branch", action.options.force.is_provided ? "-f" : null, "--env-filter", `
        CORRECT_NAME="${name}"
        CORRECT_EMAIL="${email}"
        export GIT_COMMITTER_NAME="$CORRECT_NAME"
        export GIT_COMMITTER_EMAIL="$CORRECT_EMAIL"
        export GIT_AUTHOR_NAME="$CORRECT_NAME"
        export GIT_AUTHOR_EMAIL="$CORRECT_EMAIL"
    `, "--tag-name-filter", "cat", "--", "--branches", "--tags"].filter(Boolean), {
        output: true
    })
});
