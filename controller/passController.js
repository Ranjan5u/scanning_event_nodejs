import pool from "../db.js";
import crypto from "crypto";

//-------------------------person pass event-----------------------//
export const getSingleCompanyDetail = async (req, res) => {
    try {
        const { company_id, event_id, pass_id, username, password } = req.body;

        const companyId = parseInt(company_id, 10);
        const eventId = parseInt(event_id, 10);
        const passId = parseInt(pass_id, 10);

        if (isNaN(companyId)) {
            return res.status(400).json({ status: 'error', message: "Invalid company_id. It must be a valid integer." });
        }
        if (isNaN(eventId)) {
            return res.status(400).json({ status: 'error', message: "Invalid event_id. It must be a valid integer." });
        }
        if (isNaN(passId)) {
            return res.status(400).json({ status: 'error', message: "Invalid pass_id. It must be a valid integer." });
        }

        if (username !== "admin" || password !== "admin") {
            return res.status(401).json({ status: 'error', message: "Invalid credentials" });
        }

        if (!eventId) {
            return res.status(400).json({ status: 'error', message: "event_id is required" });
        }

        if (!companyId) {
            return res.status(400).json({ status: 'error', message: "company_id is required" });
        }
        if (!eventId) {
            return res.status(400).json({ status: 'error', message: "event_id is required" });
        }
        if (!passId) {
            return res.status(400).json({ status: 'error', message: "pass_id is required" });
        }

        const [companyData] = await pool.query(
            "SELECT * FROM company_details WHERE company_id = ?",
            [companyId]
        );

        if (!companyData.length) {
            return res.status(404).json({ status: 'error', message: "Company not found" });
        }

        const allEventData = await get_all_event_data(companyId, eventId);

        if (!allEventData || allEventData.length === 0) {
            return res.status(404).json({ status: 'error', message: "No event data found" });
        }

        const [bookingData] = await event_booking_data(passId);

        if (!bookingData || bookingData.length === 0) {
            return res.status(404).json({ status: 'error', message: "No booking found with given pass_id" });
        }

        const companyName = companyData[0].company_name || "Unknown Company";
        const booking = bookingData[0];

        const formattedData = {
            general_pass: false,
            pass_president: false,
            name: companyName,
            number_of_person: booking.no_of_persons?.toString() || "0",
            number_of_person_left: booking.no_of_person_left?.toString() || "0",
            member_food_count_left: booking.member_food_count_left?.toString() || "0",
            member_gift_count_left: booking.member_gift_count_left?.toString() || "0",
            member_snacks_count_left: booking.member_snacks_count_left?.toString() || "0",
            person_name: booking.pass_details || "",
            person_mobile_no: booking.pass_mobile_no || "",
            booking_id: booking.id?.toString() || "",
            refund_member_count: booking.refund_member_count?.toString() || "0",
            event_name: allEventData[0].event_name || "",
            is_refundable: booking.is_refundable?.toString() || "0"
        };
        return res.status(200).json({
            status: '200',
            data: formattedData,
        });
    } catch (err) {
        console.error("Error occurred:", err);
        res.status(500).json({
            status: false,
            message: "An error occurred while processing your request."
        });
    }
};
export const updateEventPerson = async (req, res) => {
    const { booking_id, type, entry, food, snacks, gift, refund } = req.body;

    if (!booking_id) {
        return res.status(400).json({ status: 'error', message: 'Missing booking_id or type' });
    }

    if (!type) {
        return res.status(200).json({ status: 'error', message: 'Invalid or missing input' });
    }

    let get_event_data = await get_even_id_data(booking_id);

    if (!get_event_data.length) {
        return res.status(200).json({ status: '404', message: 'Booking ID not found' });
    }


    if (type === "entry") {
        if (entry === '' || entry === null || typeof entry === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is entry, the entry field and value must be provided' });
        }

    }


    if (type === "food") {
        if (food === '' || food === null || typeof food === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is food, the food field and value must be provided' });
        }

    }


    if (type === "snacks") {
        if (snacks === '' || snacks === null || typeof snacks === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is snacks, the snacks field and value must be provided' });
        }

    }


    if (type === "gift") {
        if (gift === '' || gift === null || typeof gift === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is gift, the gift field and value must be provided' });
        }

    }


    if (type === "refund") {
        if (refund === '' || refund === null || typeof refund === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is refund, the refund field and value must be provided' });
        }

    }



    const booking = get_event_data[0];


    if (
        booking.no_of_person_left <= 0 &&
        booking.member_food_count_left <= 0 &&
        booking.member_gift_count_left <= 0 &&
        booking.member_snacks_count_left <= 0 &&
        booking.refund_member_count <= 0
    ) {
        return res.status(200).json({ status: '404', message: 'QR limit reached' });
    }


    if (type === "entry") {
        if (booking.no_of_person_left === 0 || booking.no_of_person_left === "0") {
            return res.status(200).json({ status: 200, message: 'Entry Limit Reached' });
        } else {
            const updated_count = booking.no_of_person_left > 0 ? booking.no_of_person_left - entry : 0;
            const result = await update_entry(booking_id, updated_count);
            if (result) {

                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }


    if (type === "food") {
        if (booking.member_food_count_left === 0 || booking.member_food_count_left === "0") {
            return res.status(200).json({ status: 200, message: 'Food Limit Reached' });
        } else {
            const updated_count = booking.member_food_count_left > 0 ? booking.member_food_count_left - food : 0;
            const result = await food_entry(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }

    }



    if (type === "snacks") {
        if (booking.member_snacks_count_left === 0 || booking.member_snacks_count_left === "0") {
            return res.status(200).json({ status: 200, message: 'Snacks Limit Reached' });
        } else {
            const updated_count = booking.member_snacks_count_left > 0 ? booking.member_snacks_count_left - snacks : 0;
            const result = await snacks_entry(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }



    if (type === "gift") {
        if (booking.member_gift_count_left === 0 || booking.member_gift_count_left === "0") {
            return res.status(200).json({ status: 200, message: 'Gift Limit Reached' });
        } else {
            const updated_count = booking.member_gift_count_left > 0 ? booking.member_gift_count_left - gift : 0;
            const result = await gift_entry(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }


    if (type === "refund") {
        if (booking.refund_member_count === 0 || booking.refund_member_count === "0") {
            return res.status(200).json({ status: 200, message: 'Refund Limit Reached' });
        } else {
            const updated_count = booking.refund_member_count > 0 ? booking.refund_member_count - refund : 0;
            const result = await refund_member_count(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }



};
//-------------------------person pass event-----------------------//


//----------send otp ----------//
export const sendOtp = async (req, res) => {
    try {
        const { booking_id, phone_number } = req.body;

        if (!booking_id) {
            return res.status(400).json({ status: 'error', message: 'booking_id is required' });
        }
        if (!phone_number) {
            return res.status(400).json({ status: 'error', message: 'phone_number is required' });
        }

        const get_id = await getFetchData(booking_id);

        // console.log("data:", get_id, phone_number);

        if (!get_id || !get_id[0] || !get_id[0].pass_mobile_no) {
            return res.status(404).json({ status: 'error', message: 'phone_number is missing' });
        }
        const passMobileNumbers = get_id[0].pass_mobile_no
            .split(',')
            .map(num => num.trim());
        // console.log("passMobileNumbers Array:", passMobileNumbers);
        const cleanedPhoneNumber = phone_number.toString();
        if (passMobileNumbers.includes(cleanedPhoneNumber)) {
            const update = await otpUpdate(booking_id, phone_number);
            if (update) {
                return res.status(200).json({ status: 'success', message: 'OTP sent' });
            } else {
                return res.status(200).json({ status: 'error', message: 'otp not sent' });
            }

        } else {
            return res.status(400).json({ status: 'error', message: 'Phone number does not match' });
        }

    } catch (err) {
        // console.error("Error occurred:", err);
        res.status(500).json({
            status: false,
            message: "An error occurred while processing your request."
        });
    }
}

export const refundOtpVerify = async (req, res) => {
    try {
        const { otp, booking_id } = req.body;

        if (!otp) {
            return res.status(400).json({ status: 'error', message: 'otp is required' });
        }
        if (!booking_id) {
            return res.status(400).json({ status: 'error', message: 'booking_id is required' });
        }

        const get_verify = await verifyOtpData(booking_id);
        if (!get_verify.length) {
            return res.status(404).json({ status: 'error', message: 'Booking ID not found' });
        }
        return get_verify[0].pass_otp == otp ? res.status(200).json({ status: 'success', message: 'OTP verified' }) : res.status(400).json({ status: 'error', message: 'Invalid OTP' });
    } catch (err) {
        // console.error("Error occurred:", err);
        res.status(500).json({
            status: false,
            message: "An error occurred while processing your request."
        });
    }
}
//----------send otp ----------//


//-------------------------general pass event-----------------------//
export const singleCompanyDetailGeneralPass = async (req, res) => {
    try {
        const { id, username, password } = req.body;
        if (username !== "admin" || password !== "admin") {
            return res.status(401).json({ status: 'error', message: "Invalid credentials" });
        }

        if (!id) {
            return res.status(404).json({ status: 'error', message: "id is required" });
        }
        const data = await getAllGeneralPassForGeneralPass(id);
        if (!data || data.length === 0) {
            return res.status(404).json({ status: 'error', message: "No General Pass found" });
        }

        const general_pass = data[0];

        const output = {
            general_pass: true,
            name: general_pass.c_name,
            number_of_person: general_pass.no_of_person,
            number_of_person_left: general_pass.no_of_person_left,
            member_food_count_left: general_pass.member_food_count_left,
            member_gift_count_left: general_pass.member_gift_count_left,
            member_snacks_count_left: general_pass.member_snacks_count_left,
            id: general_pass.id,
            event_name: general_pass.event_name,
        };
        return res.status(200).json({
            status: '200',
            data: output,
        });

    } catch (err) {
        console.error("Error occurred:", err);
        res.status(500).json({
            status: false,
            message: "An error occurred while processing your request."
        });
    }
};
export const updateEventPersonGeneralPass = async (req, res) => {
    try {
        const { id, type } = req.body;

        if (!id) {
            return res.status(200).json({ status: 'error', message: 'Missing booking_id or type' });
        }

        if (!type) {
            return res.status(200).json({ status: 'error', message: 'Invalid or missing input' });
        }


        let general_event_data = await get_general_pass_single_data(id);

        if (!general_event_data.length) {
            return res.status(200).json({ status: '404', message: 'Booking ID not found' });
        }

        const ge_data = general_event_data[0];


        if (
            ge_data.no_of_person_left <= 0 &&
            ge_data.member_food_count_left <= 0 &&
            ge_data.member_gift_count_left <= 0 &&
            ge_data.member_snacks_count_left <= 0
        ) {
            return res.status(200).json({ status: '404', message: 'QR limit reached' });
        }


        if (type === "entry") {
            if (ge_data.no_of_person_left === 0 || ge_data.no_of_person_left === "0") {
                return res.status(200).json({ status: 200, message: 'Entry Limit Reached' });
            } else {
                const updated_count = ge_data.no_of_person_left > 0 ? ge_data.no_of_person_left - 1 : 0;
                const result = await gen_pass_update_entry(id, updated_count);
                if (result) {
                    return res.status(200).json({
                        status: 'success',
                        message: 'Data updated',
                    });
                } else {
                    return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
                }
            }
        }

        if (type === "food") {
            if (ge_data.member_food_count_left === 0 || ge_data.member_food_count_left === "0") {
                return res.status(200).json({ status: 200, message: 'Food Limit Reached' });
            } else {
                const updated_count = ge_data.member_food_count_left > 0 ? ge_data.member_food_count_left - 1 : 0;
                const result = await gen_pass_food_entry(id, updated_count);
                if (result) {
                    return res.status(200).json({
                        status: 'success',
                        message: 'Data updated',
                    });
                } else {
                    return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
                }
            }

        }

        if (type === "snacks") {
            if (ge_data.member_snacks_count_left === 0 || ge_data.member_snacks_count_left === "0") {
                return res.status(200).json({ status: 200, message: 'Snacks Limit Reached' });
            } else {
                const updated_count = ge_data.member_snacks_count_left > 0 ? ge_data.member_snacks_count_left - 1 : 0;
                const result = await gen_pass_snacks_entry(id, updated_count);
                if (result) {
                    return res.status(200).json({
                        status: 'success',
                        message: 'Data updated',
                    });
                } else {
                    return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
                }
            }
        }

        if (type === "gift") {
            if (ge_data.member_gift_count_left === 0 || ge_data.member_gift_count_left === "0") {
                return res.status(200).json({ status: 200, message: 'Gift Limit Reached' });
            } else {
                const updated_count = ge_data.member_gift_count_left > 0 ? ge_data.member_gift_count_left - 1 : 0;
                const result = await gen_pass_gift_entry(id, updated_count);
                if (result) {
                    return res.status(200).json({
                        status: 'success',
                        message: 'Data updated',
                    });
                } else {
                    return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
                }
            }
        }




        return res.status(200).json({ ge_data });

    } catch (err) {
        console.error("Error occurred:", err);
        res.status(500).json({
            status: false,
            message: "An error occurred while processing your request."
        });
    }
}
//-------------------------general pass event-----------------------//


//--------Scanner data ------//
export const getScannerData = async (req, res) => {
    const { member_ship_encrypt_code, username, password } = req.body;

    if (username !== "admin" || password !== "admin") {
        return res.status(401).json({ status: 'error', message: "Invalid credentials" });
    }
    if (!member_ship_encrypt_code) {
        return res.status(200).json({ status: 'error', message: "member ship encrypt code is required" });

    }


    const get_decrypt = await decryptID(member_ship_encrypt_code);
    if (!get_decrypt) {
        return res.status(200).json({ status: 'error', message: "Decryption API failed" });
    }

    const event_data = await get_event_booking_with_company_and_event(get_decrypt);
    if (!event_data.length) {
        return res.status(200).json({ status: 'error', message: "Event not found" });
    }
    return res.status(200).json({ status: 'success', 'data': event_data });
}
//--------Scanner data ------//

//-------------------------ema card persons-----------------------//
export const updateEventPersonFromEmaCard = async (req, res) => {

    const { booking_id, type, entry, food, snacks, gift, refund } = req.body;

    if (!booking_id) {
        return res.status(400).json({ status: 'error', message: 'Missing booking_id or type' });
    }

    if (!type) {
        return res.status(200).json({ status: 'error', message: 'Invalid or missing input' });
    }

    let get_event_data = await get_even_id_data(booking_id);

    if (!get_event_data.length) {
        return res.status(200).json({ status: '404', message: 'Booking ID not found' });
    }


    if (type === "entry") {
        if (entry === '' || entry === null || typeof entry === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is entry, the entry field and value must be provided' });
        }

    }


    if (type === "food") {
        if (food === '' || food === null || typeof food === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is food, the food field and value must be provided' });
        }

    }


    if (type === "snacks") {
        if (snacks === '' || snacks === null || typeof snacks === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is snacks, the snacks field and value must be provided' });
        }

    }


    if (type === "gift") {
        if (gift === '' || gift === null || typeof gift === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is gift, the gift field and value must be provided' });
        }

    }


    if (type === "refund") {
        if (refund === '' || refund === null || typeof refund === 'undefined') {
            return res.status(400).json({ status: 'error', message: 'When type is refund, the refund field and value must be provided' });
        }

    }




    const booking = get_event_data[0];


    if (
        booking.no_of_person_left <= 0 &&
        booking.member_food_count_left <= 0 &&
        booking.member_gift_count_left <= 0 &&
        booking.member_snacks_count_left <= 0 &&
        booking.refund_member_count <= 0
    ) {
        return res.status(200).json({ status: '404', message: 'QR limit reached' });
    }


    if (type === "entry") {
        if (booking.no_of_person_left === 0 || booking.no_of_person_left === "0") {
            return res.status(200).json({ status: 200, message: 'Entry Limit Reached' });
        } else {
            const updated_count = booking.no_of_person_left > 0 ? booking.no_of_person_left - entry : 0;
            const result = await update_entry(booking_id, updated_count);
            if (result) {

                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }


    if (type === "food") {
        if (booking.member_food_count_left === 0 || booking.member_food_count_left === "0") {
            return res.status(200).json({ status: 200, message: 'Food Limit Reached' });
        } else {
            const updated_count = booking.member_food_count_left > 0 ? booking.member_food_count_left - food : 0;
            const result = await food_entry(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }

    }



    if (type === "snacks") {
        if (booking.member_snacks_count_left === 0 || booking.member_snacks_count_left === "0") {
            return res.status(200).json({ status: 200, message: 'Snacks Limit Reached' });
        } else {
            const updated_count = booking.member_snacks_count_left > 0 ? booking.member_snacks_count_left - snacks : 0;
            const result = await snacks_entry(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }



    if (type === "gift") {
        if (booking.member_gift_count_left === 0 || booking.member_gift_count_left === "0") {
            return res.status(200).json({ status: 200, message: 'Gift Limit Reached' });
        } else {
            const updated_count = booking.member_gift_count_left > 0 ? booking.member_gift_count_left - gift : 0;
            const result = await gift_entry(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }


    if (type === "refund") {
        if (booking.refund_member_count === 0 || booking.refund_member_count === "0") {
            return res.status(200).json({ status: 200, message: 'Refund Limit Reached' });
        } else {
            const updated_count = booking.refund_member_count > 0 ? booking.refund_member_count - refund : 0;
            const result = await refund_member_count(booking_id, updated_count);
            if (result) {
                return res.status(200).json({
                    status: 'success',
                    message: 'Data updated',
                });
            } else {
                return res.status(500).json({ status: 'error', message: 'Failed to update entry' });
            }
        }
    }

}

//-------------------------ema card persons-----------------------//


//--------decryption_api------//
const decryptID = async (encrypt_id) => {
    let decryptionKey = 'eme_event_id';
    decryptionKey = decryptionKey.padEnd(16, '\0');
    const decryptionIv = '1234567891011121';

    const key = Buffer.from(decryptionKey, 'utf8');
    const iv = Buffer.from(decryptionIv, 'utf8');

    const decipher = crypto.createDecipheriv('aes-128-ctr', key, iv);

    let decrypted_code = decipher.update(encrypt_id, 'base64', 'utf8');
    decrypted_code += decipher.final('utf8');
    if (!decrypted_code) {
        return res.status(404).json({ status: 'error', message: "Decryption failed id not found" });
    }
    return decrypted_code;
}

async function callDecryptAPI(encrypt_code) {
    try {
        const response = await fetch('https://emamumbai.com/api_new/AppController/decryptdata', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: "admin",
                password: "admin",
                member_ship_encrypt_code: encrypt_code
            })
        });

        const data = await response.json();

        if (data.status === "success" && data.decrypted_code) {
            return data.decrypted_code;
        } else {
            console.error('API Error:', data);
            return null;
        }
    } catch (error) {
        console.error('Fetch Error:', error.message);
        return null;
    }
}
//--------decryption_api------//

//------get scanner data with company and event name-----//
const get_event_booking_with_company_and_event = async (decrypt_id) => {
    let query = `
    SELECT 
      eb.*, 
      cd.company_name, 
      ue.event_name 
    FROM 
      event_booking eb
    LEFT JOIN 
      company_details cd ON cd.company_id = eb.company_id
    LEFT JOIN 
      upcoming_events ue ON ue.id = eb.event_id
    WHERE 
      eb.company_id = ?
  `;

    try {
        const [rows] = await pool.query(query, [decrypt_id]);
        return rows;
    } catch (err) {
        console.error('Database error:', err);
        throw err;
    }
}
//------get scanner data with company and event name-----//





//below mysql queries

//---------Send OTP query -------//
const getFetchData = async (booking_id) => {
    const [data] = await pool.query("SELECT * FROM event_booking WHERE id = ?", [booking_id]);
    return data
}

const otpUpdate = async (id, phone_number) => {
    const otp = Math.floor(1000 + Math.random() * 9000);
    const query = `UPDATE event_booking SET pass_otp = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [otp, id]);
        const otpsent = await otp_api(phone_number, otp);
        if (!otpsent) {
            return false;
        }
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
}
const verifyOtpData = async (booking_id) => {
    const query = `SELECT pass_otp FROM event_booking WHERE id = ?`;
    try {
        const [rows] = await pool.query(query, [booking_id]);
        return rows;
    } catch (error) {
        console.error('Query error:', error);
        return [];
    }
}
// --- otp api-----//
const otp_api = async (phone_number, otp) => {
    let apikey = "y2BmMi7bkOvYTAh+NXAuKDHFAsO8Nsu7sCF1bdy4zgQ=";
    let clientId = "c86c5c5f-23f7-4b51-99d0-c6a2e37a60a6";
    let senderId = "EMAMUM";
    let message = `${otp} is your OTP for EMA Mumbai Member Login. Do not share this OTP with anyone.`;
    let templateId = "1007518284266734788";
    try {
        const response = await fetch(`http://65.2.162.85/api/v2/SendSMS?ApiKey=${apikey}&ClientId=${clientId}&SenderId=${senderId}&MobileNumbers=${phone_number}&Message=${message}&TemplateId=${templateId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },

        });
        const data = await response.json();
        // console.log("otp api data:", data);
        if (data.Data[0].MessageErrorDescription === "Success") {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        console.error('Fetch Error:', error.message);
        return null;
    }



}

//---------Send OTP query -------//




//-------------------------mysql query general pass event-----------------------//
const gen_pass_gift_entry = async (id, data) => {
    if (!id || data === undefined) {
        return false;
    }
    let query = `UPDATE general_pass SET member_gift_count_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
}

const gen_pass_snacks_entry = async (id, data) => {
    if (!id || data === undefined) {
        return false;
    }
    let query = `UPDATE general_pass SET member_snacks_count_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
}

const gen_pass_food_entry = async (id, data) => {
    if (!id || data === undefined) {
        return false;
    }
    let query = `UPDATE general_pass SET member_food_count_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
}

const gen_pass_update_entry = async (id, data) => {
    if (!id || data === undefined) {
        return false;
    }
    let query = `UPDATE general_pass SET no_of_person_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
}
const get_general_pass_single_data = async (id) => {
    const query = `SELECT * FROM general_pass WHERE id = ?`;
    const [get_data] = await pool.query(query, [id]);
    return get_data;
}


const getAllGeneralPassForGeneralPass = async (event_id) => {
    try {
        let query = `
            SELECT gp.*, ue.event_name, ue.event_date
            FROM general_pass gp
            LEFT JOIN upcoming_events ue ON ue.id = gp.event_id
        `;

        let params = [];

        if (event_id !== '0') {
            query += ` WHERE gp.id = ?`;
            params.push(event_id);
        }

        query += ` GROUP BY gp.id`;

        const [rows] = await pool.query(query, params);
        return rows;
    } catch (error) {
        console.error("Database query failed:", error);
        throw error;
    }
};
//-------------------------mysql query general pass event-----------------------//




//-------------------------mysql query of event person update-----------------------//
const gift_entry = async (booking_id, data) => {
    if (!booking_id || data === undefined) {
        return false;
    }
    let query = `UPDATE event_booking SET member_gift_count_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, booking_id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
};
const snacks_entry = async (booking_id, data) => {
    if (!booking_id || data === undefined) {
        return false;
    }
    let query = `UPDATE event_booking SET member_snacks_count_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, booking_id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
};
const food_entry = async (booking_id, data) => {
    if (!booking_id || data === undefined) {
        return false;
    }
    let query = `UPDATE event_booking SET member_food_count_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, booking_id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
};
const update_entry = async (booking_id, data) => {
    if (!booking_id || data === undefined) {
        return false;
    }
    let query = `UPDATE event_booking SET no_of_person_left = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, booking_id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
};
const get_even_id_data = async (event_booking_id) => {
    const query = `SELECT * FROM event_booking WHERE id = ?`;
    const [get_data] = await pool.query(query, [event_booking_id]);
    return get_data;
}
const get_all_event_data = async (company_id, event_id) => {
    let query = `
        SELECT
            eb.*,
            ue.event_name,
            ue.event_date,
            ue.is_refundable,
            c.company_name
        FROM event_booking eb
        LEFT JOIN upcoming_events ue ON ue.id = eb.event_id
        LEFT JOIN company_details c ON c.company_id = eb.company_id
        WHERE 1=1
    `;

    const params = [];

    if (company_id !== '0') {
        query += ' AND eb.company_id = ?';
        params.push(company_id);
    }

    if (event_id !== '0') {
        query += ' AND eb.event_id = ?';
        params.push(event_id);
    }

    query += `
        GROUP BY eb.id
        ORDER BY eb.created_at DESC
    `;

    try {
        const [rows] = await pool.query(query, params);
        return rows;
    } catch (err) {
        console.error('Error fetching event bookings:', err);
        throw err;
    }
};

const event_booking_data = async (event_booking_id) => {
    let query = `SELECT * from event_booking  WHERE id = ?`;
    const get_data = await pool.query(query, [event_booking_id]);
    return get_data;

}

const refund_member_count = async (booking_id, data) => {
    if (!booking_id || data === undefined) {
        return false;
    }
    let query = `UPDATE event_booking SET refund_member_count = ? WHERE id = ?`;
    try {
        const [result] = await pool.query(query, [data, booking_id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update error:', error);
        return false;
    }
}

//-------------------------mysql query of event person update-----------------------//





