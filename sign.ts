import { GetSignedUrlConfig } from "@google-cloud/storage";
import { Storage } from "@google-cloud/storage";
import { win32 } from "path";
import { StorageControlClient } from "@google-cloud/storage-control";
import "dotenv/config";

// UBLA BUCKET
const bucket1 = "inky_test_bucket";
// ACL BUCKET
const bucket2 = "inky_test_bucket_2";
const file1 = "test.txt";
const file2 = "test2.txt";

const storage = new Storage({
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});

const control = new StorageControlClient({
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});

//~~~~~~~~ Universal Methods ~~~~~~~~~
async function listBuckets(): Promise<void> {
  const [buckets] = await storage.getBuckets();

  console.log("Buckets:");
  buckets.forEach((bucket) => {
    console.log(bucket.name);
  });
}

async function listFiles(bucketName: string): Promise<void> {
  const [files] = await storage.bucket(bucketName).getFiles();
  console.log("Files: ");
  files.forEach((file) => {
    console.log(file.name);
  });
}

async function addFile(bucketName: string, path: string): Promise<void> {
  const options = {
    destination: win32.basename(path),
  };
  await storage.bucket(bucketName).upload(path, options);
}

async function generateSignedURL(
  bucketName: string,
  fileName: string
): Promise<void> {
  const options: GetSignedUrlConfig = {
    action: "read",
    expires: Date.now() + 1000 * 60 * 5, // 5 min
  };
  const url = await storage
    .bucket(bucketName)
    .file(fileName)
    .getSignedUrl(options);
  console.log(url);
}

//~~~~~~~ Uniform Bucket Level Access Methods ~~~~~~~~~~
async function createUblaBucket(bucketName: string) {
  const [bucket] = await storage.createBucket(bucketName, {
    iamConfiguration: {
      uniformBucketLevelAccess: {
        enabled: true,
      },
    },
    hierarchicalNamespace: {
      enabled: true,
    },
  });

  console.log(`Created '${bucket.name}' with hierarchical namespace enabled.`);
}
//creates a managed folder, can only be made public via api call shown here: https://cloud.google.com/storage/docs/access-control/using-iam-for-managed-folders
async function createMangedFolder(
  bucketName: string,
  managedFolderName: string
) {
  const bucketPath = control.bucketPath("_", bucketName);

  // Create the request
  const request = {
    parent: bucketPath,
    managedFolderId: managedFolderName,
  };

  // Run request
  const [response] = await control.createManagedFolder(request);
  console.log(`Created managed folder: ${response.name}.`);
}

async function listManagedFolders(bucketName: string) {
  const bucketPath = control.bucketPath("_", bucketName);

  // Create the request
  const request = {
    parent: bucketPath,
  };

  // Run request
  console.log("Folders: ");
  const [folders] = await control.listManagedFolders(request);
  folders.forEach((folder) => {
    console.log(folder.name);
  });
}

// ~~~~~~~~ ACL Bucket Methods ~~~~~~~~
//gets the url to a file accessible when it is made public
async function getUrl(bucketName: string, fileName: string): Promise<void> {
  const url = await storage.bucket(bucketName).file(fileName).name;
  console.log("https://storage.googleapis.com/" + bucketName + "/" + url);
}

async function createAclBucket(bucketName: string): Promise<void> {
  await storage.createBucket(bucketName);
}

// makePublic and makePrivate only work on the 2nd bucket because it is an ACL bucket, makes a file public
async function makePublic(bucketName: string, fileName: string): Promise<void> {
  await storage.bucket(bucketName).file(fileName).makePublic();
}

async function makePrivate(
  bucketName: string,
  fileName: string
): Promise<void> {
  await storage.bucket(bucketName).file(fileName).makePrivate();
}

export default async function main(): Promise<void> {
  console.log(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  await listBuckets().catch(console.error);
  await listFiles(bucket2);
  await listManagedFolders(bucket1);
  await makePublic(bucket2, file1);
  await getUrl(bucket2, file1);
}

main();
