/** Something from the CMS that is saved on the phone, so it can be read without internet. */
export interface DownloadService<T> {
  /** Null when nothing was saved for this language */
  readSaved(language: string): Promise<T | null>
  /** Null when nothing changed since the last download. Fails without internet. */
  download(language: string): Promise<T | null>
}
