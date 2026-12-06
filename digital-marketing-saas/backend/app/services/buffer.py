import os
import requests

from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from dotenv import load_dotenv


load_dotenv()


BUFFER_API_URL = "https://api.buffer.com"

BUFFER_API_KEY = os.getenv(
    "BUFFER_API_KEY"
)




def get_headers():

    if not BUFFER_API_KEY:

        raise ValueError(
            "BUFFER_API_KEY is not configured"
        )

    return {

        "Content-Type":
            "application/json",

        "Authorization":
            f"Bearer {BUFFER_API_KEY}"

    }




def get_buffer_organizations():

    query = """
    query {
        account {
            organizations {
                id
                name
                ownerEmail
            }
        }
    }
    """

    response = requests.post(

        BUFFER_API_URL,

        headers=get_headers(),

        json={
            "query": query
        },

        timeout=30
    )

    print(
        "Buffer Organization Status:",
        response.status_code
    )

    print(
        "Buffer Organization Response:",
        response.text
    )

    response.raise_for_status()

    return response.json()




def get_buffer_channels(
    organization_id: str
):

    query = """
    query GetChannels($input: ChannelsInput!) {

        channels(input: $input) {

            id

            name

            service

        }
    }
    """

    variables = {

        "input": {

            "organizationId":
                organization_id

        }

    }

    response = requests.post(

        BUFFER_API_URL,

        headers=get_headers(),

        json={

            "query":
                query,

            "variables":
                variables

        },

        timeout=30
    )

    print(
        "Buffer Channels Status:",
        response.status_code
    )

    print(
        "Buffer Channels Response:",
        response.text
    )

    response.raise_for_status()

    return response.json()




def get_instagram_channel_id():


    organization_response = (
        get_buffer_organizations()
    )



    if organization_response.get("errors"):

        raise ValueError(
            str(
                organization_response[
                    "errors"
                ]
            )
        )

    organizations = (
        organization_response
        .get("data", {})
        .get("account", {})
        .get("organizations", [])
    )

    if not organizations:

        raise ValueError(
            "No Buffer organization found"
        )

    
    for organization in organizations:

        organization_id = (
            organization.get("id")
        )

        if not organization_id:

            continue

        channel_response = (
            get_buffer_channels(
                organization_id
            )
        )

        if channel_response.get("errors"):

            print(
                "Buffer channel error:",
                channel_response["errors"]
            )

            continue

        channels = (
            channel_response
            .get("data", {})
            .get("channels", [])
        )

        for channel in channels:

            service = (
                channel
                .get("service")
            )

            if service == "instagram":

                channel_id = (
                    channel.get("id")
                )

                if channel_id:

                    print(
                        "Instagram Buffer Channel Found:",
                        channel_id
                    )

                    return {

                        "channel_id":
                            channel_id,

                        "organization_id":
                            organization_id,

                        "account_name":
                            channel.get("name")

                    }

  

    raise ValueError(
        "No Instagram channel found in Buffer. "
        "Please connect Instagram to Buffer first."
    )



def convert_to_buffer_datetime(
    scheduled_at
):

    if not scheduled_at:

        return None


    if isinstance(
        scheduled_at,
        str
    ):

        scheduled_at = (
            datetime.fromisoformat(
                scheduled_at
            )
        )

   

    if scheduled_at.tzinfo:

        utc_time = (
            scheduled_at
            .astimezone(timezone.utc)
        )

    else:

       

        india_time = (
            scheduled_at.replace(
                tzinfo=ZoneInfo(
                    "Asia/Kolkata"
                )
            )
        )

        utc_time = (
            india_time
            .astimezone(timezone.utc)
        )

    return (
        utc_time
        .isoformat()
        .replace(
            "+00:00",
            "Z"
        )
    )




def publish_buffer_post(

    text: str,

    image_url: str,

    scheduled_at=None

):

    

    if not text:

        raise ValueError(
            "Post content is required"
        )

    if not image_url:

        raise ValueError(
            "Instagram image URL is required"
        )

  

    instagram_channel = (
        get_instagram_channel_id()
    )

    channel_id = (
        instagram_channel[
            "channel_id"
        ]
    )

   

    buffer_due_at = (
        convert_to_buffer_datetime(
            scheduled_at
        )
    )

  

    if buffer_due_at:

        mutation = """
        mutation CreateInstagramScheduledPost(
            $text: String!,
            $channelId: ChannelId!,
            $imageUrl: String!,
            $dueAt: DateTime!
        ) {

            createPost(
                input: {

                    text: $text

                    channelId: $channelId

                    schedulingType: notification

                    mode: customScheduled

                    dueAt: $dueAt

                    assets: [

                        {

                            image: {

                                url: $imageUrl

                            }

                        }

                    ]

                    metadata: {

                        instagram: {

                            type: post

                            shouldShareToFeed: true

                        }

                    }

                }
            ) {

                ... on PostActionSuccess {

                    post {

                        id

                        text

                        dueAt

                        status

                        channelId

                        assets {

                            id

                            mimeType

                        }

                    }

                }

                ... on MutationError {

                    message

                }

            }

        }
        """

        variables = {

            "text":
                text,

            "channelId":
                channel_id,

            "imageUrl":
                image_url,

            "dueAt":
                buffer_due_at

        }



    else:

        mutation = """
        mutation CreateInstagramPost(
            $text: String!,
            $channelId: ChannelId!,
            $imageUrl: String!
        ) {

            createPost(
                input: {

                    text: $text

                    channelId: $channelId

                    schedulingType: notification

                    mode: addToQueue

                    assets: [

                        {

                            image: {

                                url: $imageUrl

                            }

                        }

                    ]

                    metadata: {

                        instagram: {

                            type: post

                            shouldShareToFeed: true

                        }

                    }

                }
            ) {

                ... on PostActionSuccess {

                    post {

                        id

                        text

                        dueAt

                        status

                        channelId

                        assets {

                            id

                            mimeType

                        }

                    }

                }

                ... on MutationError {

                    message

                }

            }

        }
        """

        variables = {

            "text":
                text,

            "channelId":
                channel_id,

            "imageUrl":
                image_url

        }

  

    response = requests.post(

        BUFFER_API_URL,

        headers=get_headers(),

        json={

            "query":
                mutation,

            "variables":
                variables

        },

        timeout=30

    )

    print(
        "Buffer Publish Status:",
        response.status_code
    )

    print(
        "Buffer Publish Response:",
        response.text
    )

    response.raise_for_status()

    result = response.json()

   

    if result.get("errors"):

        raise ValueError(
            str(
                result["errors"]
            )
        )

  

    result["_buffer_channel_id"] = (
        channel_id
    )

    result["_buffer_channel_name"] = (
        instagram_channel.get(
            "account_name"
        )
    )

    return result