/**
 * User Profile API Route - Fetches current user details and handles profile photo uploads
 */

import { NextRequest, NextResponse } from 'next/server';
import { httpClient, ApiError, API_BASE_URL } from '@/utils/httpClient';
import { successResponse, errorResponse } from '@/utils/apiResponseHelpers';
import type { UserProfile } from '@/services/userService';
import { encryptIfEnabled } from '@/utils/enAndDecUtils';
import { BACKEND_API_ENDPOINTS } from '@/routes/backendApiEndpoints';
import path from 'path';
import fs from 'fs';

interface BackendApiResponse {
  status: string;
  data: UserProfile;
  message?: string;
}

/**
 * Mirrors PHP's preg_replace('/[^a-z0-9]+/i', '-', ...) folder-slug logic
 * used in HsHrEmpPicture::showPictureNext()
 */
function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Build nameFolder / idFolder exactly as the PHP backend does in showPictureNext().
 */
function getEmployeeFolders(employee: UserProfile['employee']): { nameFolder: string; idFolder: string } {
  const fullName = [
    employee?.emp_firstname ?? '',
    employee?.emp_lastname ?? '',
  ]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' ')
    .trim();

  const nameFolder = slugify(fullName) || 'employee';
  const idFolder = slugify(String(employee?.employee_id ?? employee?.emp_number ?? '')) || 'unknown';
  return { nameFolder, idFolder };
}

/**
 * GET - Fetch current user profile
 * • If profile_picture is a /uploads/ path → return as-is (file was saved on upload)
 * • If profile_picture is a legacy data:image blob → migrate: save to disk, update backend, return local path
 */
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const backendResponse = await httpClient.get<BackendApiResponse>(
      BACKEND_API_ENDPOINTS.USER.USER_PROFILE,
      { token, showNotification: false }
    );
    const userData = backendResponse.data;
    const employee = userData?.employee;

    if (employee?.profile_picture) {
      const pictureSrc = employee.profile_picture;
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

      // Legacy base64 blob → migrate to local file (runs once until DB records epic_next_js_filename)
      if (pictureSrc.startsWith('data:image') && employee) {
        try {
          const { nameFolder, idFolder } = getEmployeeFolders(employee);
          const filename = 'profile.png';
          const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'employees', nameFolder, idFolder);
          const localFilePath = path.join(uploadDir, filename);

          if (!fs.existsSync(localFilePath)) {
            fs.mkdirSync(uploadDir, { recursive: true });
            const base64Data = pictureSrc.replace(/^data:image\/\w+;base64,/, '');
            fs.writeFileSync(localFilePath, Buffer.from(base64Data, 'base64'));
          }

          // Tell backend to record the filename so future GETs return the /uploads/ path
          await fetch(`${API_BASE_URL}${BACKEND_API_ENDPOINTS.USER.UPDATE_PHOTO}`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ epic_next_js_filename: filename }),
          }).catch(() => null); // non-fatal

          userData.employee = {
            ...employee,
            profile_picture: `/uploads/employees/${nameFolder}/${idFolder}/${filename}`,
          };
        } catch (migrateError) {
          console.error('Legacy profile picture migration failed:', migrateError);
        }
      } else if (pictureSrc.startsWith('/uploads/')) {
        // Backend already resolved the path — prepend basePath so the browser URL is correct
        userData.employee = {
          ...employee,
          profile_picture: `${basePath}${pictureSrc}`,
        };
      }
    }

    return NextResponse.json(
      successResponse(encryptIfEnabled(userData), 'User details fetched successfully')
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        errorResponse(error.message, error.statusCode, error.errors),
        { status: error.statusCode || 500 }
      );
    }
    return NextResponse.json(errorResponse('Failed to fetch user details', 500), { status: 500 });
  }
}

/**
 * POST - Upload a new profile photo
 * 1. Validate file (type + size)
 * 2. Fetch the employee's profile to determine the correct folder path
 * 3. Save image to  public/uploads/employees/{nameFolder}/{idFolder}/{timestamp}.{ext}
 *    (removes old files in that folder first so old photos are replaced)
 * 4. Send { epic_next_js_filename } as JSON to the Yii backend — it only records the name
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || null;

    if (!token) {
      return NextResponse.json(errorResponse('Authentication required', 401), { status: 401 });
    }

    const formData = await request.formData();
    const photo = formData.get('photo');

    if (!(photo instanceof File)) {
      return NextResponse.json(errorResponse('Photo file is required', 400), { status: 400 });
    }

    const maxSizeInBytes = 3 * 1024 * 1024;
    if (photo.size > maxSizeInBytes) {
      return NextResponse.json(
        errorResponse('Image is above 3 MB', 400),
        { status: 400 }
      );
    }

    // Validate MIME type
    const allowedMime = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedMime.includes(photo.type)) {
      return NextResponse.json(
        errorResponse('Only JPG, JPEG, and PNG files are allowed', 400),
        { status: 400 }
      );
    }

    // Validate extension
    const ext = path.extname(photo.name).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png'];
    const safeExt = allowedExts.includes(ext) ? ext : '.jpg';

    // Fetch employee profile to derive the correct folder structure
    const profileResponse = await httpClient.get<BackendApiResponse>(
      BACKEND_API_ENDPOINTS.USER.USER_PROFILE,
      { token, showNotification: false }
    );
    const employee = profileResponse.data?.employee;

    if (!employee) {
      return NextResponse.json(errorResponse('Failed to retrieve employee info', 500), { status: 500 });
    }

    const { nameFolder, idFolder } = getEmployeeFolders(employee);
    const filename = `${Date.now()}${safeExt}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'employees', nameFolder, idFolder);

    fs.mkdirSync(uploadDir, { recursive: true });

    // Remove existing photos in this folder so old images are replaced
    for (const existing of fs.readdirSync(uploadDir)) {
      try {
        fs.unlinkSync(path.join(uploadDir, existing));
      } catch {
        // non-fatal — proceed to write the new file
      }
    }

    // Write new photo to disk
    const arrayBuffer = await photo.arrayBuffer();
    const localFilePath = path.join(uploadDir, filename);
    fs.writeFileSync(localFilePath, Buffer.from(arrayBuffer));

    // Notify backend: only the filename is stored in the DB
    const backendResponse = await fetch(`${API_BASE_URL}${BACKEND_API_ENDPOINTS.USER.UPDATE_PHOTO}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ epic_next_js_filename: filename }),
    });

    const backendData = await backendResponse.json().catch(() => null);

    if (!backendResponse.ok) {
      // Rollback: remove the file we just saved
      try { fs.unlinkSync(localFilePath); } catch { /* ignore */ }
      return NextResponse.json(
        errorResponse(
          backendData?.message || 'Failed to update profile photo',
          backendResponse.status,
          backendData?.errors
        ),
        { status: backendResponse.status }
      );
    }
    const localPath = `/uploads/employees/${nameFolder}/${idFolder}/${filename}`;
    return NextResponse.json(
      successResponse(
        { profile_picture: localPath },
        backendData?.message || 'Profile photo updated.'
      ),
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(errorResponse('Failed to update profile photo', 500), { status: 500 });
  }
}