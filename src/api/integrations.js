// Placeholder integrations for Supabase migration
// These can be implemented with actual services later

export const Core = {
  InvokeLLM: () => Promise.resolve({ error: 'Not implemented' }),
  SendEmail: () => Promise.resolve({ error: 'Not implemented' }),
  UploadFile: () => Promise.resolve({ error: 'Not implemented' }),
  GenerateImage: () => Promise.resolve({ error: 'Not implemented' }),
  ExtractDataFromUploadedFile: () => Promise.resolve({ error: 'Not implemented' })
};

export const InvokeLLM = Core.InvokeLLM;
export const SendEmail = Core.SendEmail;
export const UploadFile = Core.UploadFile;
export const GenerateImage = Core.GenerateImage;
export const ExtractDataFromUploadedFile = Core.ExtractDataFromUploadedFile;
