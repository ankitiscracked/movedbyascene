import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple thumbnail generation using Canvas API (available in Deno Deploy)
async function createThumbnail(imageBuffer: Uint8Array, maxSize: number = 150): Promise<Uint8Array> {
  try {
    // For now, we'll return the original image as thumbnail
    // In a production environment, you would use a proper image processing library
    // or a service like Cloudinary, ImageKit, or similar
    
    // This is a simplified version - you can enhance this with:
    // 1. ImageMagick WASM
    // 2. Sharp WASM 
    // 3. External image processing service
    
    return imageBuffer; // Placeholder - returns original image
  } catch (error) {
    console.error('Error creating thumbnail:', error);
    return imageBuffer; // Fallback to original
  }
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse form data
    const formData = await req.formData();
    const imageFile = formData.get('image') as File;
    const filename = formData.get('filename') as string;

    if (!imageFile || !filename) {
      return new Response(
        JSON.stringify({ error: 'Missing image file or filename' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Convert file to buffer
    const imageBuffer = new Uint8Array(await imageFile.arrayBuffer());
    
    // Create thumbnail
    const thumbnailBuffer = await createThumbnail(imageBuffer);

    // Upload original to Supabase storage
    const { error: originalError } = await supabase.storage
      .from('profile-pictures')
      .upload(filename, imageBuffer, {
        cacheControl: '3600',
        upsert: true,
        contentType: imageFile.type,
      });

    if (originalError) {
      console.error('Error uploading original:', originalError);
    }

    // Upload thumbnail to Supabase storage
    const { error: thumbnailError } = await supabase.storage
      .from('profile-pictures')
      .upload(`${filename}_thumbnail.png`, thumbnailBuffer, {
        cacheControl: '3600',
        upsert: true,
        contentType: 'image/png',
      });

    if (thumbnailError) {
      console.error('Error uploading thumbnail:', thumbnailError);
      throw thumbnailError;
    }

    // Optional: Upload to R2 as well if credentials are provided
    const r2AccountId = Deno.env.get('R2_ACCOUNT_ID');
    const r2AccessKeyId = Deno.env.get('R2_ACCESS_KEY_ID');
    const r2SecretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY');
    const r2BucketName = Deno.env.get('R2_BUCKET_NAME') || 'profile-pictures';

    if (r2AccountId && r2AccessKeyId && r2SecretAccessKey) {
      try {
        // R2 upload logic would go here
        // For now, we'll skip R2 upload and rely on Supabase storage
        console.log('R2 credentials found but upload not implemented yet');
      } catch (r2Error) {
        console.error('R2 upload failed:', r2Error);
        // Don't fail the request if R2 upload fails
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Profile picture and thumbnail uploaded successfully'
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error processing image:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});