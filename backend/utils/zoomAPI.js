const axios = require('axios');

const createZoomMeeting = async (topic, startTime, duration) => {
  try {
    // Get OAuth token
    const tokenResponse = await axios.post(
      'https://zoom.us/oauth/token',
      null,
      {
        params: {
          grant_type: 'client_credentials'
        },
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${process.env.ZOOM_API_KEY}:${process.env.ZOOM_API_SECRET}`
          ).toString('base64')}`
        }
      }
    );

    const accessToken = tokenResponse.data.access_token;

    // Create meeting
    const meetingResponse = await axios.post(
      'https://api.zoom.us/v2/users/me/meetings',
      {
        topic: topic || 'Online Tuition Class',
        type: 2, // Scheduled meeting
        start_time: new Date(startTime).toISOString(),
        duration: duration || 60,
        timezone: 'Asia/Kolkata',
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true,
          mute_upon_entry: true,
          waiting_room: false,
          approval_type: 0,
          registration_type: 1
        }
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return meetingResponse.data;
  } catch (error) {
    console.error('Zoom API Error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Failed to create Zoom meeting');
  }
};

const updateZoomMeeting = async (meetingId, updates) => {
  try {
    // Get OAuth token
    const tokenResponse = await axios.post(
      'https://zoom.us/oauth/token',
      null,
      {
        params: {
          grant_type: 'client_credentials'
        },
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${process.env.ZOOM_API_KEY}:${process.env.ZOOM_API_SECRET}`
          ).toString('base64')}`
        }
      }
    );

    const accessToken = tokenResponse.data.access_token;

    const response = await axios.patch(
      `https://api.zoom.us/v2/meetings/${meetingId}`,
      updates,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Zoom API Error:', error.response?.data || error.message);
    throw new Error('Failed to update Zoom meeting');
  }
};

module.exports = {
  createZoomMeeting,
  updateZoomMeeting
};