Some testing methods for google cloud storage.
Make sure you have the path to your ADC json in your .env under GOOGLE_APPLICATION_CREDENTIALS
To run, use the command npx tsx sign.ts

Most info taken from here: https://cloud.google.com/nodejs/docs/reference/storage/latest

Info about ACL vs Uniform Bucket Level Access can be found here:
https://cloud.google.com/storage/docs/access-control/lists#iam-vs-acl
https://cloud.google.com/storage/docs/uniform-bucket-level-access
https://cloud.google.com/storage/docs/hns-overview

Info on how to make data public using both methods can be found here:
https://cloud.google.com/storage/docs/access-control/making-data-public

Info on how to make a managed folder public can be found here:
https://cloud.google.com/storage/docs/access-control/using-iam-for-managed-folders
