import java.util.Scanner;

public class AffineCipher {

    static boolean isValidKey(int a)
    {
        a = ((a % 26) + 26) % 26;
        for (int i = 1; i < 26; i++)
        {
            if ((a * i) % 26 == 1)
            {
                return true;    
            }
        }
        return false;          
    }

    static String encryptMessage(char[] msg, int a, int b)
    {
      
        a = ((a % 26) + 26) % 26;
        b = ((b % 26) + 26) % 26;

        /// Cipher Text initially empty
        String cipher = "";
        for (int i = 0; i < msg.length; i++)
        {
            // Sirf letters A-Z encrypt honge, baqi (space, nishan) waise hi rahenge
            /* applying encryption formula ( a x + b ) mod m
            {here x is msg[i] and m is 26} and added 'A' to
            bring it in range of ascii alphabet[ 65-90 | A-Z ] */
            if (msg[i] >= 'A' && msg[i] <= 'Z')
            {
                cipher = cipher
                        + (char) ((((a * (msg[i] - 'A')) + b) % 26) + 'A');
            } else // else simply append the character as it is
            {
                cipher += msg[i];
            }
        }
        return cipher;
    }

    static String decryptCipher(String cipher, int a, int b)
    {
        a = ((a % 26) + 26) % 26;
        b = ((b % 26) + 26) % 26;

        String msg = "";
        int a_inv = 0;
        int flag = 0;

        //Find a^-1 (the multiplicative inverse of a
        //in the group of integers modulo m.)
        for (int i = 0; i < 26; i++)
        {
            flag = (a * i) % 26;

            // Check if (a*i)%26 == 1,
            // then i will be the multiplicative inverse of a
            if (flag == 1)
            {
                a_inv = i;
            }
        }

        for (int i = 0; i < cipher.length(); i++)
        {
            /*Applying decryption formula a^-1 ( x - b ) mod m
            {here x is cipher[i] and m is 26} and added 'A'
            to bring it in range of ASCII alphabet[ 65-90 | A-Z ] */
            if (cipher.charAt(i) >= 'A' && cipher.charAt(i) <= 'Z')
            {
                msg = msg + (char) (((((a_inv *
                        (cipher.charAt(i) - 'A' - b)) % 26) + 26) % 26) + 'A');
            }
            else //else simply append the character as it is
            {
                msg += cipher.charAt(i);
            }
        }

        return msg;
    }

    // Driver code
    public static void main(String[] args)
    {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter message: ");
        String msg = sc.nextLine().toUpperCase();   // code sirf A-Z samajhta hai

        System.out.print("Enter key a: ");
        if (!sc.hasNextInt())
        {
            System.out.println("Error: key a must be a whole number.");
            sc.close();
            return;     // program ended here
        }
        int keyA = sc.nextInt();

        System.out.print("Enter key b: ");
        if (!sc.hasNextInt())
        {
            System.out.println("Error: key b must be a whole number.");
            sc.close();
            return;
        }
        int keyB = sc.nextInt();

        if (!isValidKey(keyA))
        {
            System.out.println("Error: a must be one of 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25.");
            sc.close();
            return;
        }

        // Calling encryption function
        String cipherText = encryptMessage(msg.toCharArray(), keyA, keyB);
        System.out.println("Encrypted Message is : " + cipherText);

        // Calling Decryption function
        System.out.println("Decrypted Message is: " + decryptCipher(cipherText, keyA, keyB));

        sc.close();
    }
}