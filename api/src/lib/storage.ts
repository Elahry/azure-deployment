import {
  BlobSASPermissions,
  SASProtocol,
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters
} from "@azure/storage-blob";

const accountName = process.env.STORAGE_ACCOUNT_NAME!;
const accountKey = process.env.STORAGE_ACCOUNT_KEY!;
const containerName = process.env.STORAGE_CONTAINER || "photos";

export function makeUploadSasUrl(blobName: string, minutesValid = 10) {
  if (!accountName || !accountKey) throw new Error("Missing STORAGE_ACCOUNT_NAME or STORAGE_ACCOUNT_KEY");

  const sharedKey = new StorageSharedKeyCredential(accountName, accountKey);
  const now = new Date();
  const expiresOn = new Date(now.getTime() + minutesValid * 60 * 1000);

  const sas = generateBlobSASQueryParameters(
    {
      containerName,
      blobName,
      permissions: BlobSASPermissions.parse("cw"),
      startsOn: new Date(now.getTime() - 60_000),
      expiresOn,
      protocol: SASProtocol.Https
    },
    sharedKey
  ).toString();

  const baseUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${encodeURIComponent(blobName)}`;
  return `${baseUrl}?${sas}`;
}

export function makeReadUrl(blobName: string) {
  return `https://${accountName}.blob.core.windows.net/${containerName}/${encodeURIComponent(blobName)}`;
}
