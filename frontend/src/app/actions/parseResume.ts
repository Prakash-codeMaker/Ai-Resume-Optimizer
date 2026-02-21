'use server';

// Simplified server action that just validates the file
export async function parseResume(formData: FormData) {
    const file = formData.get('file') as File;
    if (!file) {
        throw new Error('No file provided');
    }

    // Return a placeholder - actual parsing will happen client-side
    return { text: '' };
}
